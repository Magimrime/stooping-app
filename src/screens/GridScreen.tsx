import { useCallback, useEffect, useMemo, useState } from "react";
import { ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { fetchCategories, fetchProductsAdvanced } from "../api/shopify";
import AppHeader from "../components/AppHeader";
import BottomSheet from "../components/BottomSheet";
import Button, { IconButton } from "../components/Button";
import Checkbox from "../components/Checkbox";
import Icon from "../components/Icon";
import Pill from "../components/Pill";
import ProductGrid from "../components/ProductGrid";
import { useProductFeed } from "../hooks/useProductFeed";
import { colors, serif } from "../theme/colors";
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
          <Icon name="search" size={18} color={colors.inkFaint} />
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
            <IconButton
              name="close-circle"
              size={18}
              color={colors.inkFaint}
              onPress={() => setPending("")}
              accessibilityLabel="Clear search"
            />
          )}
        </View>
        <Button label="Search" onPress={onSearch} size="md" rounded="xl" fullWidth={false} />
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
        <Pill label="Filter" icon="options-outline" badge={filterCount} onPress={onFilter} />
        <Pill label={`Sort: ${sortLabel}`} icon="swap-vertical" onPress={onSort} />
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
    fetchCategories()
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
            <Pill key={t} label={t} trailingIcon="close" active onPress={() => toggleTag(t)} />
          ))}
        </ScrollView>
      )}
    </View>
  );

  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-white">
      <AppHeader />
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
            <Button
              label="Clear all"
              variant="secondary"
              size="md"
              fullWidth={false}
              className="flex-1"
              onPress={() => {
                setSelectedTags([]);
                setIncludeSoldOut(false);
              }}
            />
            <Button
              label="Show results"
              size="md"
              fullWidth={false}
              className="flex-1"
              onPress={() => setFilterOpen(false)}
            />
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
              <TouchableOpacity
                key={opt.label}
                onPress={() => {
                  setSort(opt);
                  setSortOpen(false);
                }}
                activeOpacity={0.6}
                className="flex-row items-center justify-between border-b border-[#F0EEE7] py-4"
              >
                <Text
                  className={`text-base ${active ? "font-bold text-brand-green" : "text-[#1A1A1A]"}`}
                >
                  {opt.label}
                </Text>
                {active ? <Icon name="checkmark" size={20} color={colors.green} /> : null}
              </TouchableOpacity>
            );
          })}
        </View>
      </BottomSheet>
    </SafeAreaView>
  );
}
