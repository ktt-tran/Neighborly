import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OwnerActions } from '@/components/listing/owner-actions';
import { OwnerRow } from '@/components/listing/owner-row';
import { RequestPanel } from '@/components/listing/request-panel';
import { EmptyState } from '@/components/ui/empty-state';
import { Icon } from '@/components/ui/icon';
import { IconButton } from '@/components/ui/icon-button';
import { PriceTag } from '@/components/ui/price-tag';
import { ThemedText } from '@/components/ui/themed-text';
import { categoryLabel } from '@/constants/categories';
import { Colors, Spacing } from '@/constants/theme';
import { useListing } from '@/hooks/use-listing';
import { useCurrentUser } from '@/providers/auth-provider';
import { openConversation } from '@/services/messages';
import { requestRental } from '@/services/rentals';
import { formatDateRange } from '@/utils/format';

/**
 * Listing details. Loads the listing by id from Firestore instead of trusting
 * a JSON blob passed through the URL (the original approach let any deep link
 * render fabricated listings).
 */
export default function ListingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const me = useCurrentUser();
  const { listing, loading } = useListing(id);

  if (loading) {
    return <ActivityIndicator color={Colors.coral} style={styles.center} />;
  }

  if (!listing || (!listing.available && listing.ownerId !== me.id)) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top + Spacing.md }]}>
        <EmptyState
          icon="file-tray-outline"
          title="This listing is gone"
          body="The owner paused or removed it. There’s plenty more on your feed."
        />
        <IconButton icon="close" label="Close" onPress={() => router.back()} />
      </View>
    );
  }

  const isOwner = listing.ownerId === me.id;

  const messageOwner = async () => {
    try {
      const conversationId = await openConversation(me, listing);
      router.push({ pathname: '/chat/[id]', params: { id: conversationId } });
    } catch {
      Alert.alert('Couldn’t open chat', 'Check your connection and try again.');
    }
  };

  const submitRequest = async (start: Date, end: Date) => {
    const conversationId = await requestRental(me, listing, start, end);
    router.replace({ pathname: '/chat/[id]', params: { id: conversationId } });
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View>
          <Image
            source={{ uri: listing.imageUrl }}
            style={styles.photo}
            contentFit="cover"
            accessibilityLabel={`Photo of ${listing.title}`}
          />
          <View style={[styles.close, { top: insets.top + Spacing.xs }]}>
            <IconButton icon="close" label="Close" variant="floating" onPress={() => router.back()} />
          </View>
          <PriceTag amount={listing.pricePerDay} size="lg" style={styles.tag} />
        </View>

        <View style={styles.body}>
          <View style={styles.titleBlock}>
            <ThemedText type="caption" tone="stone">
              {categoryLabel(listing.category)}
            </ThemedText>
            <ThemedText type="title" accessibilityRole="header">
              {listing.title}
            </ThemedText>
            <View style={styles.metaRow}>
              <Icon name="location-outline" size={16} color={Colors.stone} />
              <ThemedText type="small" tone="stone">
                {listing.locationLabel || 'Nearby'}
              </ThemedText>
            </View>
            <View style={styles.metaRow}>
              <Icon name="calendar-outline" size={16} color={Colors.stone} />
              <ThemedText type="small" tone="stone">
                Available {formatDateRange(listing.availableFrom, listing.availableUntil)}
              </ThemedText>
            </View>
          </View>

          <OwnerRow listing={listing} onMessage={isOwner ? undefined : messageOwner} />

          <View style={styles.section}>
            <ThemedText type="subheading">About this tool</ThemedText>
            <ThemedText tone="stone">{listing.description}</ThemedText>
          </View>

          <View style={styles.note}>
            <Icon name="shield-checkmark-outline" size={20} color={Colors.mossInk} />
            <ThemedText type="small" tone="stone" style={styles.noteText}>
              The exact pickup spot is shared in chat after the owner accepts. Pay in person when
              you pick it up.
            </ThemedText>
          </View>
        </View>
      </ScrollView>

      {isOwner ? (
        <OwnerActions listing={listing} />
      ) : (
        <RequestPanel listing={listing} onSubmit={submitRequest} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  center: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  scroll: {
    paddingBottom: Spacing.xl,
  },
  photo: {
    width: '100%',
    aspectRatio: 1.1,
    backgroundColor: Colors.line,
  },
  close: {
    position: 'absolute',
    right: Spacing.md,
  },
  tag: {
    position: 'absolute',
    left: Spacing.lg,
    bottom: -Spacing.lg,
  },
  body: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl + Spacing.xs,
    gap: Spacing.lg,
  },
  titleBlock: {
    gap: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  section: {
    gap: Spacing.xs,
  },
  note: {
    flexDirection: 'row',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: 14,
    backgroundColor: Colors.mossWash,
  },
  noteText: {
    flex: 1,
  },
});
