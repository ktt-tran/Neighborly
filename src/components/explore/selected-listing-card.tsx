import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { PriceTag } from '@/components/ui/price-tag';
import { ThemedText } from '@/components/ui/themed-text';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';
import type { FeedListing } from '@/types/models';
import { formatDistance, publicName } from '@/utils/format';

interface SelectedListingCardProps {
  listing: FeedListing;
  onOpen: () => void;
}

export function SelectedListingCard({ listing, onOpen }: SelectedListingCardProps) {
  return (
    <View style={styles.card}>
      <Pressable onPress={onOpen} style={styles.top} accessibilityRole="button">
        <Image source={{ uri: listing.imageUrl }} style={styles.photo} contentFit="cover" />
        <View style={styles.text}>
          <ThemedText type="subheading" numberOfLines={2}>
            {listing.title}
          </ThemedText>
          <ThemedText type="caption" tone="stone" numberOfLines={1}>
            {publicName(listing.ownerName)}, {formatDistance(listing.distanceMi).toLowerCase()}
          </ThemedText>
          <PriceTag amount={listing.pricePerDay} size="sm" style={styles.tag} />
        </View>
      </Pressable>
      <Button label="See details and dates" onPress={onOpen} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.sheet - 6,
    backgroundColor: Colors.surface,
    ...Shadow.lifted,
  },
  top: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  photo: {
    width: 84,
    height: 84,
    borderRadius: Radius.thumb,
    backgroundColor: Colors.line,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  tag: {
    marginTop: Spacing.xxs,
  },
});
