import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/ui/avatar';
import { ThemedText } from '@/components/ui/themed-text';
import { Colors, Spacing } from '@/constants/theme';
import { otherParticipant } from '@/hooks/use-conversations';
import type { Conversation } from '@/types/models';
import { formatRelativeTime, publicName } from '@/utils/format';

interface ConversationRowProps {
  conversation: Conversation;
  myId: string;
  onPress: () => void;
}

export function ConversationRow({ conversation, myId, onPress }: ConversationRowProps) {
  const other = otherParticipant(conversation, myId);
  const fromMe = conversation.lastSenderId === myId;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <Avatar name={other.name} photoURL={other.photoURL} size={52} />
      <View style={styles.body}>
        <View style={styles.top}>
          <ThemedText type="bodyStrong" numberOfLines={1} style={styles.name}>
            {publicName(other.name)}
          </ThemedText>
          <ThemedText type="caption" tone="stone">
            {formatRelativeTime(conversation.updatedAt)}
          </ThemedText>
        </View>
        <ThemedText type="caption" tone="coral" numberOfLines={1}>
          {conversation.listingTitle}
        </ThemedText>
        <ThemedText type="small" tone="stone" numberOfLines={1}>
          {fromMe ? 'You: ' : ''}
          {conversation.lastMessage}
        </ThemedText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  pressed: {
    backgroundColor: Colors.coralWash,
  },
  body: {
    flex: 1,
    gap: 1,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.xs,
  },
  name: {
    flex: 1,
  },
});
