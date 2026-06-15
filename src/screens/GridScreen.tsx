import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { fetchCollections, fetchProductsAdvanced } from "../api/shopify";
import BottomSheet from "../components/BottomSheet";
import Checkbox from "../components/Checkbox";
import ProductGrid from "../components/ProductGrid";
import { useProductFeed } from "../hooks/useProductFeed";
import { serif } from "../theme/colors";
import { SORT_OPTIONS, type Collection, type SortOption } from "../types";

function Hero({
  pending,
  setPending,
  onSearch,
}: {
  pending: string;
  setPending: (s: string) => void;
  onSearch: () => void;
}) {
  return (
    <View className="px-2 pb-2 pt-2">
      <Text
        className="text-center text-4xl leading-tight text-[#1A1A1A]"
        style={{ fontFamily: serif }}
      >
        Free treasures, ready for a good home
      </Text>
      <Text className="mt-2 text-center text-base text-[#5C5C5C]">
        Hot items move fast — order yours today.
      </Text>

      <View className="mt-5 flex-row items-center gap-2">
        <View className="flex-1 flex-row items-center rounded-xl border border-[#E0DDD3] bg-white px-3">
          <Text className="text-base text-[#9CA3AF]">🔍</Text>
          <TextInput
            value={pending}
            onChangeText={setPending}
            onSubmitEditing={onSearch}
            returnKeyType="search"
            placeholder="Search products…"
            placeholderTextColor="#9CA3AF"
            className="flex-1 px-2 py-3 text-base text-[#1A1A1A]"
          />
          {pending.length > 0 && (
            <Pressable onPress={() => setPending("")} hitSlop={8}>
              <Text className="px-1 text-base text-[#9CA3AF]">✕</Text>
            </Pressable>
          )}
        </View>
        <Pressable onPress={onSearch} className="rounded-xl bg-brand-green px-5 py-3">
          <Text className="font-bold text-white">Search</Text>
        </Pressable>
      </View>
    </View>
  );
}

function ControlsRow({
  count,
  hasMore,
  sortLabel,
  filterCount,
  onSort,
  onFilter,
}: {
  count: number;
  hasMore: boolean;
  sortLabel: string;
  filterCount: number;
  onSort: () => void;
  onFilter: () => void;
}) {
  return (
    <View className="mt-3 flex-row items-center justify-between border-t border-[#ECEAE3] pt-3">
      <Text className="text-sm text-[#5C5C5C]">
        {count}
        {hasMore ? "+" : ""} {count === 1 ? "item" : "items"}
      </Text>
      <View className="flex-row gap-2">
        <Pressable
          onPress={onFilter}
          className="flex-row items-center gap-1 rounded-full border border-[#E0DDD3] px-3 py-1.5"
        >
          <Text className="text-sm font-semibold text-[#1A1A1A]">Filter</Text>
          {filterCount > 0 && (
            <View className="h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-green px-1">
              <Text className="text-[11px] font-bold text-white">{filterCount}</Text>
            </View>
          )}
        </Pressable>
        <Pressable
          onPress={onSort}
          className="flex-row items-center gap-1 rounded-full border border-[#E0DDD3] px-3 py-1.5"
        >
          <Text className="text-sm font-semibold text-[#1A1A1A]">Sort: {sortLabel}</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function GridScreen() {
  const [pending, setPending] = useState("");
  const [search, setSearch] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [includeSoldOut, setIncludeSoldOut] = useState(false);
  const [sort, setSort] = useState<SortOption>(SORT_OPTIONS[0]);
  const [categories, setCategories] = useState<Collection[]>([]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  useEffect(() => {
    fetchCollections()
      .then(setCategories)
      .catch(() => {});
  }, []);

  // Stable key so the feed only reloads when filters actually change.
  const tagsKey = useMemo(() => [...selectedTags].sort().join("|"), [selectedTags]);
  const fetcher = useCallback(
    (after?: string | null) =>
      fetchProductsAdvanced({
        search,
        tags: selectedTags,
        includeSoldOut,
        sortKey: sort.sortKey,
        reverse: sort.reverse,
        after,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [search, tagsKey, includeSoldOut, sort.sortKey, sort.reverse]
  );
  const feed = useProductFeed(fetcher);

  const toggleTag = (t: string) =>
    setSelectedTags((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
    );

  const filterCount = selectedTags.length + (includeSoldOut ? 1 : 0);

  const header = (
    <View>
      <Hero pending={pending} setPending={setPending} onSearch={() => setSearch(pending.trim())} />
      <ControlsRow
        count={feed.items.length}
        hasMore={feed.hasNextPage}
        sortLabel={sort.label}
        filterCount={filterCount}
        onSort={() => setSortOpen(true)}
        onFilter={() => setFilterOpen(true)}
      />
      {selectedTags.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mt-3"
          contentContainerStyle={{ gap: 8 }}
        >
          {selectedTags.map((t) => (
            <Pressable
              key={t}
              onPress={() => toggleTag(t)}
              className="flex-row items-center gap-1 rounded-full bg-brand-green/10 px-3 py-1.5"
            >
              <Text className="text-sm font-semibold text-brand-green">{t}</Text>
              <Text className="text-sm font-bold text-brand-green">✕</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      <ProductGrid
        items={feed.items}
        loading={feed.loading}
        refreshing={feed.refreshing}
        loadingMore={feed.loadingMore}
        error={feed.error}
        onRefresh={feed.refresh}
        onLoadMore={feed.loadMore}
        onRetry={feed.reload}
        header={header}
        emptyTitle={search || filterCount ? "No matches" : "No items right now"}
        emptySubtitle={
          search || filterCount
            ? "Try fewer filters or a different search."
            : "The shelves are between drops — check back this Sunday."
        }
      />

      {/* Filter sheet — opt-in, multi-select, mirrors the website's category checkboxes */}
      <BottomSheet
        visible={filterOpen}
        title="Filter"
        onClose={() => setFilterOpen(false)}
        footer={
          <View className="flex-row gap-3">
            <Pressable
              onPress={() => {
                setSelectedTags([]);
                setIncludeSoldOut(false);
              }}
              className="flex-1 items-center rounded-full border-2 border-brand-green py-3"
            >
              <Text className="font-bold text-brand-green">Clear all</Text>
            </Pressable>
            <Pressable
              onPress={() => setFilterOpen(false)}
              className="flex-1 items-center rounded-full bg-brand-green py-3"
            >
              <Text className="font-bold text-white">Show results</Text>
            </Pressable>
          </View>
        }
      >
        <ScrollView className="px-5" contentContainerStyle={{ paddingVertical: 4 }}>
          <Text className="mb-1 mt-2 text-xs font-bold uppercase tracking-wide text-[#9CA3AF]">
            Availability
          </Text>
          <Checkbox
            label="Include sold out"
            checked={includeSoldOut}
            onToggle={() => setIncludeSoldOut((v) => !v)}
          />
          <Text className="mb-1 mt-3 text-xs font-bold uppercase tracking-wide text-[#9CA3AF]">
            Categories
          </Text>
          {categories.map((c) => (
            <Checkbox
              key={c.id}
              label={c.title}
              checked={selectedTags.includes(c.title)}
              onToggle={() => toggleTag(c.title)}
            />
          ))}
        </ScrollView>
      </BottomSheet>

      {/* Sort sheet */}
      <BottomSheet visible={sortOpen} title="Sort by" onClose={() => setSortOpen(false)}>
        <View className="px-5 pb-2">
          {SORT_OPTIONS.map((opt) => {
            const active = opt.label === sort.label;
            return (
              <Pressable
                key={opt.label}
                onPress={() => {
                  setSort(opt);
                  setSortOpen(false);
                }}
                className="flex-row items-center justify-between border-b border-[#F0EEE7] py-4"
              >
                <Text
                  className={`text-base ${active ? "font-bold text-brand-green" : "text-[#1A1A1A]"}`}
                >
                  {opt.label}
                </Text>
                {active ? <Text className="text-brand-green">✓</Text> : null}
              </Pressable>
            );
          })}
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
}
