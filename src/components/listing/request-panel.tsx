import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { DateField } from '@/components/ui/date-field';
import { ThemedText } from '@/components/ui/themed-text';
import { Colors, Spacing } from '@/constants/theme';
import { MAX_RENTAL_DAYS } from '@/services/rentals';
import type { Listing } from '@/types/models';
import { formatPrice, rentalDays } from '@/utils/format';

interface RequestPanelProps {
  listing: Listing;
  onSubmit: (start: Date, end: Date) => Promise<void>;
}

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

/** Sticky footer on the listing page: choose dates, see the total, send the request. */
export function RequestPanel({ listing, onSubmit }: RequestPanelProps) {
  const insets = useSafeAreaInsets();
  const earliest = new Date(Math.max(startOfToday().getTime(), listing.availableFrom.getTime()));
  const [start, setStart] = useState(earliest);
  const [end, setEnd] = useState(earliest);
  const [sending, setSending] = useState(false);

  const days = rentalDays(start, end);
  const tooLong = days > MAX_RENTAL_DAYS;

  const changeStart = (date: Date) => {
    setStart(date);
    if (date > end) setEnd(date);
  };

  const send = async () => {
    setSending(true);
    try {
      await onSubmit(start, end);
    } catch (error) {
      Alert.alert('Request not sent', (error as Error).message || 'Try again in a moment.');
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={[styles.panel, { paddingBottom: Math.max(insets.bottom, Spacing.md) }]}>
      <View style={styles.dates}>
        <DateField
          label="From"
          value={start}
          onChange={changeStart}
          minimumDate={earliest}
          maximumDate={listing.availableUntil}
        />
        <DateField
          label="Until"
          value={end}
          onChange={setEnd}
          minimumDate={start}
          maximumDate={listing.availableUntil}
        />
      </View>
      <View style={styles.footer}>
        <View>
          <ThemedText type="heading">{formatPrice(days * listing.pricePerDay)}</ThemedText>
          <ThemedText type="caption" tone={tooLong ? 'danger' : 'stone'}>
            {tooLong
              ? `Up to ${MAX_RENTAL_DAYS} days per request`
              : `${days} ${days === 1 ? 'day' : 'days'} × ${formatPrice(listing.pricePerDay)}`}
          </ThemedText>
        </View>
        <Button
          label="Send request"
          onPress={send}
          loading={sending}
          disabled={tooLong}
          style={styles.button}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.line,
  },
  dates: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  button: {
    flex: 1,
    maxWidth: 200,
  },
});
