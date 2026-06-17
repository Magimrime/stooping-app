import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useEffect, useRef, useState } from "react";
import type { PageResult, Product } from "../types";

type Fetcher = (after?: string | null) => Promise<PageResult<Product>>;

interface FeedState {
  items: Product[];
  loading: boolean; // initial load
  refreshing: boolean;
  loadingMore: boolean;
  error: string | null;
  hasNextPage: boolean;
  refresh: () => void;
  loadMore: () => void;
  reload: () => void;
}

/** Generic infinite-scroll + pull-to-refresh feed over any paginated fetcher. */
export function useProductFeed(fetcher: Fetcher): FeedState {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cursor = useRef<string | null>(null);
  const hasNext = useRef(true);
  const inFlight = useRef(false); // synchronous guard against overlapping loads

  const load = useCallback(
    async (mode: "initial" | "refresh" | "more") => {
      if (inFlight.current) return;
      if (mode === "more" && !hasNext.current) return;
      inFlight.current = true;
      if (mode === "initial") setLoading(true);
      if (mode === "refresh") setRefreshing(true);
      if (mode === "more") setLoadingMore(true);
      setError(null);
      try {
        const after = mode === "more" ? cursor.current : null;
        const page = await fetcher(after);
        cursor.current = page.endCursor;
        hasNext.current = page.hasNextPage;
        setItems((prev) => {
          if (mode !== "more") return page.items;
          // Dedupe by id so a product never appears twice across pages.
          const seen = new Set(prev.map((p) => p.id));
          return [...prev, ...page.items.filter((p) => !seen.has(p.id))];
        });
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load");
      } finally {
        inFlight.current = false;
        setLoading(false);
        setRefreshing(false);
        setLoadingMore(false);
      }
    },
    [fetcher]
  );

  // Reload from scratch whenever the fetcher identity changes (e.g. collection switch).
  useEffect(() => {
    cursor.current = null;
    hasNext.current = true;
    load("initial");
  }, [fetcher]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep inventory fresh: silently refresh each time the screen regains focus
  // (skips the very first focus, which the mount effect already handled).
  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      load("refresh");
    }, [load])
  );

  return {
    items,
    loading,
    refreshing,
    loadingMore,
    error,
    hasNextPage: hasNext.current,
    refresh: () => load("refresh"),
    loadMore: () => load("more"),
    reload: () => load("initial"),
  };
}
