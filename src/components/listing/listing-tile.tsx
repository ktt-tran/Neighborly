import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { PriceTag } from '@/components/ui/price-tag';
import { ThemedText } from '@/components/ui/themed-text';
import { Colors, Radius, Spacing } from '@/constants/theme';
import type { FeedListing } from '@/types/models';
import { formatDistance, publicName } from '@/utils/format';

interface ListingTileProps {
  listing: FeedListing;
  onPress: () => void;
  width?: number;
}

/** Tall photo tile used in the "Closest to you" rail. */
export function ListingTile({ listing, onPress, width = 180 }: ListingTileProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${listing.title}, ${formatDistance(listing.distanceMi)}, $${listing.pricePerDay} per day`}
      style={({ pressed }) => [styles.tile, { width }, pressed && styles.pressed]}>
      <View>
        <Image
          source={{ uri: listing.imageUrl }}
          style={[styles.photo, { height: width * 1.1 }]}
          contentFit="cover"
          transition={150}
        />
        <PriceTag amount={listing.pricePerDay} size="md" style={styles.tag} />
      </View>
      <ThemedText type="bodyStrong" numberOfLines={1}>
        {listing.title}
      </ThemedText>
      <ThemedText type="caption" tone="stone" numberOfLines={1}>
        {publicName(listing.ownerName)}, {formatDistance(listing.distanceMi).toLowerCase()}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    gap: 4,
  },
  photo: {
    width: '100%',
    borderRadius: Radius.card,
    backgroundColor: Colors.line,
    marginBottom: Spacing.xxs,
  },
  tag: {
    position: 'absolute',
    left: Spacing.xs,
    bottom: Spacing.sm,
  },
  pressed: {
    opacity: 0.85,
  },
});
