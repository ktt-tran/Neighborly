import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { PriceTag } from '@/components/ui/price-tag';
import { ThemedText } from '@/components/ui/themed-text';
import { categoryLabel } from '@/constants/categories';
import { Colors, Radius, Spacing } from '@/constants/theme';
import type { FeedListing } from '@/types/models';
import { formatDistance, publicName } from '@/utils/format';

interface ListingRowProps {
  listing: FeedListing;
  onPress: () => void;
}

/** Compact row used in the main feed list. */
export function ListingRow({ listing, onPress }: ListingRowProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${listing.title}, ${formatDistance(listing.distanceMi)}, $${listing.pricePerDay} per day`}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <Image
        source={{ uri: listing.imageUrl }}
        style={styles.photo}
        contentFit="cover"
        transition={150}
      />
      <View style={styles.body}>
        <ThemedText type="caption" tone="stone">
          {categoryLabel(listing.category)}
        </ThemedText>
        <ThemedText type="subheading" numberOfLines={2}>
          {listing.title}
        </ThemedText>
        <View style={styles.meta}>
          <Icon name="location-outline" size={14} color={Colors.stone} />
          <ThemedText type="caption" tone="stone" numberOfLines={1} style={styles.metaText}>
            {publicName(listing.ownerName)}, {formatDistance(listing.distanceMi).toLowerCase()}
          </ThemedText>
        </View>
        <PriceTag amount={listing.pricePerDay} size="sm" style={styles.tag} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  photo: {
    width: 112,
    height: 112,
    borderRadius: Radius.thumb,
    backgroundColor: Colors.line,
  },
  body: {
    flex: 1,
    gap: 2,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  metaText: {
    flex: 1,
  },
  tag: {
    marginTop: Spacing.xs,
  },
  pressed: {
    backgroundColor: Colors.coralWash,
  },
});
