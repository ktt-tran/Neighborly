import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { FlatList, Keyboard, Pressable, StyleSheet, View } from 'react-native';
import type { Region } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ListingsMap, type ListingsMapHandle } from '@/components/explore/listings-map';
import { SelectedListingCard } from '@/components/explore/selected-listing-card';
import { IconButton } from '@/components/ui/icon-button';
import { SearchField } from '@/components/ui/search-field';
import { ThemedText } from '@/components/ui/themed-text';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';
import { useFeed } from '@/hooks/use-feed';
import { useLocation } from '@/hooks/use-location';
import { useCurrentUser } from '@/providers/auth-provider';
import type { FeedListing } from '@/types/models';
import { formatDistance, formatPrice } from '@/utils/format';

/** Used only until the device location (or the first listing) is known. */
const FALLBACK_REGION: Region = {
  latitude: 38.9072,
  longitude: -77.0369,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

export default function ExploreScreen() {
  const router = useRouter();
  const profile = useCurrentUser();
  const location = useLocation();
  const mapRef = useRef<ListingsMapHandle>(null);

  const [search, setSearch] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [selected, setSelected] = useState<FeedListing | null>(null);

  const feed = useFeed({ viewer: profile, location: location.coords, search });

  // MapView only reads initialRegion on mount, so the map waits until location settles.
  const center = location.coords ?? feed.all[0]?.coordinate;
  const initialRegion: Region = center
    ? { ...center, latitudeDelta: 0.04, longitudeDelta: 0.04 }
    : FALLBACK_REGION;

  const select = (listing: FeedListing) => {
    setSelected(listing);
    setShowResults(false);
    Keyboard.dismiss();
    mapRef.current?.focus(listing.coordinate);
  };

  const recenter = async () => {
    const coords = location.coords ?? (await location.refresh());
    if (coords) mapRef.current?.focus(coords);
  };

  const ready = location.status !== 'loading';

  return (
    <View style={styles.screen}>
      {ready ? (
        <ListingsMap
          ref={mapRef}
          listings={feed.listings}
          selectedId={selected?.id ?? null}
          initialRegion={initialRegion}
          onSelect={select}
          onMapPress={() => {
            setSelected(null);
            setShowResults(false);
            Keyboard.dismiss();
          }}
        />
      ) : null}

      <SafeAreaView edges={['top']} style={styles.top} pointerEvents="box-none">
        <SearchField
          value={search}
          onChangeText={(text) => {
            setSearch(text);
            setShowResults(text.trim().length > 0);
          }}
          onFocus={() => setShowResults(search.trim().length > 0)}
          placeholder="Search the map"
          floating
        />

        {showResults ? (
          <View style={styles.results}>
            {feed.listings.length > 0 ? (
              <FlatList
                data={feed.listings}
                keyExtractor={(item) => item.id}
                keyboardShouldPersistTaps="handled"
                ItemSeparatorComponent={() => <View style={styles.separator} />}
                renderItem={({ item }) => (
                  <Pressable onPress={() => select(item)} style={styles.result} accessibilityRole="button">
                    <View style={styles.resultText}>
                      <ThemedText type="bodyStrong" numberOfLines={1}>
                        {item.title}
                      </ThemedText>
                      <ThemedText type="caption" tone="stone">
                        {formatDistance(item.distanceMi)}
                      </ThemedText>
                    </View>
                    <ThemedText type="smallStrong" tone="moss">
                      {formatPrice(item.pricePerDay)}/day
                    </ThemedText>
                  </Pressable>
                )}
              />
            ) : (
              <ThemedText tone="stone" style={styles.noResults}>
                No tools match “{search.trim()}” nearby.
              </ThemedText>
            )}
          </View>
        ) : null}
      </SafeAreaView>

      <View style={styles.bottom} pointerEvents="box-none">
        <View style={styles.recenter}>
          <IconButton icon="locate" label="Center on my location" variant="floating" onPress={recenter} />
        </View>
        {selected && !showResults ? (
          <SelectedListingCard
            listing={selected}
            onOpen={() => router.push({ pathname: '/listing/[id]', params: { id: selected.id } })}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.line,
  },
  top: {
    position: 'absolute',
    top: 0,
    left: Spacing.md,
    right: Spacing.md,
    paddingTop: Spacing.xs,
    gap: Spacing.xs,
  },
  results: {
    maxHeight: 320,
    borderRadius: Radius.card,
    backgroundColor: Colors.surface,
    overflow: 'hidden',
    ...Shadow.lifted,
  },
  result: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  resultText: {
    flex: 1,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.line,
    marginLeft: Spacing.md,
  },
  noResults: {
    padding: Spacing.md,
  },
  bottom: {
    position: 'absolute',
    left: Spacing.md,
    right: Spacing.md,
    bottom: Spacing.md,
    gap: Spacing.sm,
  },
  recenter: {
    alignSelf: 'flex-end',
  },
});
