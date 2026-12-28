import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CategoryRow } from '@/components/feed/category-row';
import { FeedHeader } from '@/components/feed/feed-header';
import { NearbyRail } from '@/components/feed/nearby-rail';
import { ListingRow } from '@/components/listing/listing-row';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { SearchField } from '@/components/ui/search-field';
import { ThemedText } from '@/components/ui/themed-text';
import { categoryLabel } from '@/constants/categories';
import { Colors, Spacing } from '@/constants/theme';
import { useCategories } from '@/hooks/use-categories';
import { useFeed } from '@/hooks/use-feed';
import { useLocation } from '@/hooks/use-location';
import { useCurrentUser } from '@/providers/auth-provider';
import type { FeedListing } from '@/types/models';

const RAIL_SIZE = 6;

export default function HomeScreen() {
  const router = useRouter();
  const profile = useCurrentUser();
  const categories = useCategories();
  const location = useLocation();
  const [category, setCategory] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const feed = useFeed({ viewer: profile, location: location.coords, category, search });
  const browsing = !category && !search.trim();

  const openListing = (listing: FeedListing) =>
    router.push({ pathname: '/listing/[id]', params: { id: listing.id } });

  const onRefresh = async () => {
    setRefreshing(true);
    await location.refresh();
    setRefreshing(false);
  };

  // While browsing, the rail shows the closest items and the list shows the rest.
  const rail = browsing ? feed.listings.slice(0, RAIL_SIZE) : [];
  const rows = browsing ? feed.listings.slice(RAIL_SIZE) : feed.listings;
  const listTitle = !browsing
    ? `${feed.listings.length} ${feed.listings.length === 1 ? 'result' : 'results'}${category ? ` in ${categoryLabel(category, categories)}` : ''}`
    : rows.length > 0
      ? 'More around you'
      : null;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={rows}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ListingRow listing={item} onPress={() => openListing(item)} />}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.coral} />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <FeedHeader
              profile={profile}
              locationStatus={location.status}
              onEnableLocation={location.refresh}
            />
            <SearchField value={search} onChangeText={setSearch} style={styles.search} />
            <CategoryRow categories={categories} selected={category} onSelect={setCategory} />
            <NearbyRail
              title={location.coords ? 'Closest to you' : 'Just listed'}
              listings={rail}
              onOpen={openListing}
            />
            {listTitle ? (
              <ThemedText type="heading" style={styles.listTitle} accessibilityRole="header">
                {listTitle}
              </ThemedText>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          feed.loading ? (
            <ActivityIndicator color={Colors.coral} style={styles.loading} />
          ) : feed.error ? (
            <EmptyState icon="cloud-offline-outline" title="Can’t reach Neighborly" body={feed.error} />
          ) : !browsing ? (
            <EmptyState
              icon="search-outline"
              title="Nothing matches yet"
              body="Try another word or category. New tools are listed every day."
              action={
                <Button
                  label="Clear filters"
                  variant="secondary"
                  onPress={() => {
                    setSearch('');
                    setCategory(null);
                  }}
                />
              }
            />
          ) : rail.length === 0 ? (
            <EmptyState
              icon="hammer-outline"
              title="Be the first to lend"
              body="No one nearby has listed a tool yet. Share something you own and earn from it."
              action={<Button label="List a tool" onPress={() => router.navigate('/post')} />}
            />
          ) : undefined
        }
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  content: {
    paddingBottom: Spacing.xxl,
  },
  header: {
    gap: Spacing.lg,
    paddingBottom: Spacing.xs,
  },
  search: {
    marginHorizontal: Spacing.lg,
    marginTop: -Spacing.xxs,
  },
  listTitle: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.xs,
  },
  loading: {
    marginTop: Spacing.xxl,
  },
});
