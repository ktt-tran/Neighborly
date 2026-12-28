import { FlatList, StyleSheet, View } from 'react-native';

import { ListingTile } from '@/components/listing/listing-tile';
import { ThemedText } from '@/components/ui/themed-text';
import { Spacing } from '@/constants/theme';
import type { FeedListing } from '@/types/models';

interface NearbyRailProps {
  title: string;
  listings: FeedListing[];
  onOpen: (listing: FeedListing) => void;
}

export function NearbyRail({ title, listings, onOpen }: NearbyRailProps) {
  if (listings.length === 0) return null;

  return (
    <View style={styles.wrapper}>
      <ThemedText type="heading" style={styles.title} accessibilityRole="header">
        {title}
      </ThemedText>
      <FlatList
        horizontal
        data={listings}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ListingTile listing={item} onPress={() => onOpen(item)} />}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.sm,
  },
  title: {
    paddingHorizontal: Spacing.lg,
  },
  list: {
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
});
