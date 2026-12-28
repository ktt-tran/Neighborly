import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { ThemedText } from '@/components/ui/themed-text';
import { Colors, Spacing } from '@/constants/theme';
import { deleteListing, setListingAvailability } from '@/services/listings';
import type { Listing } from '@/types/models';

/** Footer shown instead of the request panel when viewing your own listing. */
export function OwnerActions({ listing }: { listing: Listing }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    setBusy(true);
    try {
      await setListingAvailability(listing.id, !listing.available);
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = () =>
    Alert.alert('Delete this listing?', 'Neighbors will no longer see it. This can’t be undone.', [
      { text: 'Keep listing', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteListing(listing);
          router.back();
        },
      },
    ]);

  return (
    <View style={[styles.panel, { paddingBottom: Math.max(insets.bottom, Spacing.md) }]}>
      <ThemedText type="small" tone="stone">
        {listing.available
          ? 'This is your listing. Neighbors can request it.'
          : 'This listing is paused. Neighbors can’t see it right now.'}
      </ThemedText>
      <View style={styles.row}>
        <Button
          label={listing.available ? 'Pause listing' : 'Resume listing'}
          variant="secondary"
          onPress={toggle}
          loading={busy}
          style={styles.flex}
        />
        <Button label="Delete" variant="danger" onPress={confirmDelete} style={styles.flex} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.line,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  flex: {
    flex: 1,
  },
});
