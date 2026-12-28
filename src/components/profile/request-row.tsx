import { Image } from 'expo-image';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { ThemedText } from '@/components/ui/themed-text';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { conversationIdFor, sendMessage } from '@/services/messages';
import { updateRentalStatus } from '@/services/rentals';
import type { RentalRequest, RentalStatus } from '@/types/models';
import { formatDateRange, formatPrice } from '@/utils/format';

const STATUS: Record<RentalStatus, { label: string; bg: string; fg: string }> = {
  pending: { label: 'Waiting for reply', bg: Colors.manila, fg: Colors.ink },
  accepted: { label: 'Accepted', bg: Colors.mossWash, fg: Colors.mossInk },
  declined: { label: 'Declined', bg: Colors.dangerWash, fg: Colors.danger },
  cancelled: { label: 'Cancelled', bg: Colors.line, fg: Colors.stone },
};

interface RequestRowProps {
  request: RentalRequest;
  role: 'owner' | 'renter';
  myId: string;
}

export function RequestRow({ request, role, myId }: RequestRowProps) {
  const [busy, setBusy] = useState<RentalStatus | null>(null);
  const status = STATUS[request.status];

  const respond = async (next: RentalStatus, note: string) => {
    setBusy(next);
    try {
      await updateRentalStatus(request, next);
      const chatId = conversationIdFor(request.listingId, request.ownerId, request.renterId);
      await sendMessage(chatId, myId, note);
    } catch {
      Alert.alert('Couldn’t update the request', 'Check your connection and try again.');
    } finally {
      setBusy(null);
    }
  };

  const dates = formatDateRange(request.startDate, request.endDate);

  return (
    <View style={styles.row}>
      <Image source={{ uri: request.listingImageUrl }} style={styles.photo} contentFit="cover" />
      <View style={styles.body}>
        <ThemedText type="bodyStrong" numberOfLines={1}>
          {request.listingTitle}
        </ThemedText>
        <ThemedText type="small" tone="stone">
          {role === 'owner' ? `${request.renterName}, ` : ''}
          {dates}, {formatPrice(request.total)}
        </ThemedText>
        <View style={[styles.pill, { backgroundColor: status.bg }]}>
          <ThemedText type="caption" style={{ color: status.fg }}>
            {status.label}
          </ThemedText>
        </View>

        {request.status === 'pending' && role === 'owner' ? (
          <View style={styles.actions}>
            <Button
              label="Accept"
              size="compact"
              loading={busy === 'accepted'}
              onPress={() =>
                respond('accepted', `Accepted for ${dates}. Let’s set a pickup time.`)
              }
            />
            <Button
              label="Decline"
              size="compact"
              variant="secondary"
              loading={busy === 'declined'}
              onPress={() =>
                respond('declined', `Sorry, I can’t lend it for ${dates}.`)
              }
            />
          </View>
        ) : null}

        {request.status === 'pending' && role === 'renter' ? (
          <View style={styles.actions}>
            <Button
              label="Cancel request"
              size="compact"
              variant="secondary"
              loading={busy === 'cancelled'}
              onPress={() => respond('cancelled', `I’ve cancelled my request for ${dates}.`)}
            />
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  photo: {
    width: 64,
    height: 64,
    borderRadius: Radius.thumb,
    backgroundColor: Colors.line,
  },
  body: {
    flex: 1,
    gap: 4,
  },
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.xs + 2,
    paddingVertical: 3,
    borderRadius: Radius.chip,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginTop: Spacing.xxs,
  },
});
