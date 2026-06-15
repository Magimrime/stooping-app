import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createCart } from "../api/shopify";
import { scheduleOrderReminders } from "../lib/notifications";
import type { ConfirmedOrder, OrderItem, Product } from "../types";

const CART_KEY = "order:cart";
const LAST_ORDER_KEY = "order:last";

interface OrderContextValue {
  items: OrderItem[];
  count: number;
  hydrated: boolean;
  inCart: (variantId: string) => boolean;
  add: (product: Product, quantity?: number) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
  confirm: () => Promise<ConfirmedOrder>;
  lastOrder: ConfirmedOrder | null;
}

const OrderContext = createContext<OrderContextValue | null>(null);

function genOrderNumber(): string {
  // Human-friendly: SC-XXXX based on time + randomness.
  const n = (Date.now() % 100000).toString().padStart(5, "0");
  return `SC-${n}`;
}

export function OrderProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<OrderItem[]>([]);
  const [lastOrder, setLastOrder] = useState<ConfirmedOrder | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const didHydrate = useRef(false);

  // Hydrate from disk once.
  useEffect(() => {
    (async () => {
      try {
        const [cartRaw, lastRaw] = await Promise.all([
          AsyncStorage.getItem(CART_KEY),
          AsyncStorage.getItem(LAST_ORDER_KEY),
        ]);
        if (cartRaw) setItems(JSON.parse(cartRaw) as OrderItem[]);
        if (lastRaw) setLastOrder(JSON.parse(lastRaw) as ConfirmedOrder);
      } catch {
        // ignore corrupt cache
      } finally {
        didHydrate.current = true;
        setHydrated(true);
      }
    })();
  }, []);

  // Persist cart whenever it changes (after hydration).
  useEffect(() => {
    if (!didHydrate.current) return;
    AsyncStorage.setItem(CART_KEY, JSON.stringify(items)).catch(() => {});
  }, [items]);

  const add = useCallback((product: Product, quantity = 1) => {
    if (!product.variantId) return;
    setItems((prev) => {
      const existing = prev.find((i) => i.variantId === product.variantId);
      const max = Math.max(1, product.quantityAvailable || 1);
      if (existing) {
        return prev.map((i) =>
          i.variantId === product.variantId
            ? { ...i, quantity: Math.min(max, i.quantity + quantity) }
            : i
        );
      }
      const item: OrderItem = {
        variantId: product.variantId,
        productId: product.id,
        handle: product.handle,
        title: product.title,
        image: product.image,
        quantity: Math.min(max, quantity),
        maxQuantity: max,
      };
      return [...prev, item];
    });
  }, []);

  const setQuantity = useCallback((variantId: string, quantity: number) => {
    setItems((prev) =>
      prev
        .map((i) =>
          i.variantId === variantId
            ? { ...i, quantity: Math.max(0, Math.min(i.maxQuantity, quantity)) }
            : i
        )
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const remove = useCallback((variantId: string) => {
    setItems((prev) => prev.filter((i) => i.variantId !== variantId));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const inCart = useCallback(
    (variantId: string) => items.some((i) => i.variantId === variantId),
    [items]
  );

  const confirm = useCallback(async (): Promise<ConfirmedOrder> => {
    if (!items.length) throw new Error("Your order is empty");
    const cart = await createCart(
      items.map((i) => ({ merchandiseId: i.variantId, quantity: i.quantity }))
    );
    const orderNumber = genOrderNumber();
    await scheduleOrderReminders(orderNumber);

    const order: ConfirmedOrder = {
      orderNumber,
      checkoutUrl: cart.checkoutUrl,
      items,
      createdAt: Date.now(),
    };
    await AsyncStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order)).catch(() => {});
    setLastOrder(order);
    setItems([]);
    return order;
  }, [items]);

  const value = useMemo<OrderContextValue>(
    () => ({
      items,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      hydrated,
      inCart,
      add,
      setQuantity,
      remove,
      clear,
      confirm,
      lastOrder,
    }),
    [items, hydrated, inCart, add, setQuantity, remove, clear, confirm, lastOrder]
  );

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export function useOrder(): OrderContextValue {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error("useOrder must be used within OrderProvider");
  return ctx;
}
