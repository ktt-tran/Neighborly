import { StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/ui/avatar';
import { IconButton } from '@/components/ui/icon-button';
import { ThemedText } from '@/components/ui/themed-text';
import { Colors, Spacing } from '@/constants/theme';
import type { Listing } from '@/types/models';
import { publicName } from '@/utils/format';

interface OwnerRowProps {
  listing: Listing;
  onMessage?: () => void;
}

export function OwnerRow({ listing, onMessage }: OwnerRowProps) {
  return (
    <View style={styles.row}>
      <Avatar name={listing.ownerName} photoURL={listing.ownerPhotoURL} size={48} />
      <View style={styles.text}>
        <ThemedText type="caption" tone="stone">
          Lent by
        </ThemedText>
        <ThemedText type="subheading">{publicName(listing.ownerName)}</ThemedText>
      </View>
      {onMessage ? (
        <IconButton
          icon="chatbubble-ellipses-outline"
          label={`Message ${publicName(listing.ownerName)}`}
          onPress={onMessage}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.line,
  },
  text: {
    flex: 1,
  },
});
