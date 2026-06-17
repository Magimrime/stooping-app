// Domain types for the Stooping Club Berkeley app.

/** A normalized product card / detail shape mapped from the Shopify Storefront API. */
export interface Product {
  /** Shopify product GID, e.g. gid://shopify/Product/123 */
  id: string;
  handle: string;
  title: string;
  /** Featured image URL (may be undefined for image-less products). */
  image?: string;
  /** All gallery image URLs (detail view). */
  images: string[];
  /** Always "$0.00" for this store, but kept dynamic for safety. */
  priceText: string;
  /** Whether the first/only variant is available for sale. */
  available: boolean;
  /** Total inventory across variants (stock count shown to the user). */
  stockCount: number;
  /** Parsed from the description text ("Condition: like new"); may be undefined. */
  condition?: string;
  /** Category tags (used for Collections chips + origin story flavor). */
  tags: string[];
  /** Cleaned description text (Condition/Dimensions lines stripped of leading noise). */
  description: string;
  /** First variant GID — required to add to a Shopify cart. */
  variantId: string;
  /** Quantity available for the first variant. */
  quantityAvailable: number;
}

export interface Collection {
  id: string;
  title: string;
  handle: string;
  /** Representative image (collection image, else first product's image). */
  image?: string;
}

/** Sort options for the Shop/Browse feed (mirrors the website's Sort control). */
export type SortOption = {
  label: string;
  sortKey: "BEST_SELLING" | "CREATED_AT" | "TITLE";
  reverse: boolean;
};

export const SORT_OPTIONS: SortOption[] = [
  { label: "Featured", sortKey: "BEST_SELLING", reverse: false },
  { label: "Newest", sortKey: "CREATED_AT", reverse: true },
  { label: "Title: A–Z", sortKey: "TITLE", reverse: false },
  { label: "Title: Z–A", sortKey: "TITLE", reverse: true },
];

/** A line in the user's local order/cart. */
export interface OrderItem {
  variantId: string;
  productId: string;
  handle: string;
  title: string;
  image?: string;
  quantity: number;
  /** Max addable, captured at add-time from quantityAvailable. */
  maxQuantity: number;
}

/** A confirmed order, persisted after Confirm. */
export interface ConfirmedOrder {
  orderNumber: string;
  checkoutUrl: string;
  items: OrderItem[];
  createdAt: number;
}

export interface PageResult<T> {
  items: T[];
  endCursor: string | null;
  hasNextPage: boolean;
}

// ---- Navigation param lists ----

import type { NavigatorScreenParams } from "@react-navigation/native";

export type MainTabParamList = {
  Home: undefined;
  Grid: undefined;
  Collections: undefined;
  Stroll: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<MainTabParamList>;
  Category: { handle: string; title: string };
  Product: { handle: string; title?: string };
  Order: undefined;
  Account: undefined;
  About: undefined;
  Donate: undefined;
  OrderConfirmed: { orderNumber: string; checkoutUrl: string };
};
