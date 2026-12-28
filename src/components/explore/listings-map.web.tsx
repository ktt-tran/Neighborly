import { forwardRef, useImperativeHandle } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ListingRow } from '@/components/listing/listing-row';
import { ThemedText } from '@/components/ui/themed-text';
import { Colors, Spacing } from '@/constants/theme';

import type { ListingsMapHandle, ListingsMapProps } from './listings-map';

/** react-native-maps has no web support; on web the map tab shows a list instead. */
export const ListingsMap = forwardRef<ListingsMapHandle, ListingsMapProps>(function ListingsMap(
  { listings, onSelect },
  ref,
) {
  useImperativeHandle(ref, () => ({ focus: () => {} }));

  return (
    <View style={styles.wrapper}>
      <ScrollView contentContainerStyle={styles.list}>
        <ThemedText type="small" tone="stone" style={styles.note}>
          The map is available in the iOS and Android apps.
        </ThemedText>
        {listings.map((l) => (
          <ListingRow key={l.id} listing={l} onPress={() => onSelect(l)} />
        ))}
      </ScrollView>
    </View>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Colors.paper,
  },
  list: {
    paddingTop: 140,
    paddingBottom: 220,
  },
  note: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
});
