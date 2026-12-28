import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/ui/themed-text';
import { Colors, Spacing } from '@/constants/theme';
import type { Message } from '@/types/models';
import { formatRelativeTime } from '@/utils/format';

interface MessageBubbleProps {
  message: Message;
  mine: boolean;
  showTime: boolean;
}

export function MessageBubble({ message, mine, showTime }: MessageBubbleProps) {
  return (
    <View style={[styles.wrapper, mine ? styles.right : styles.left]}>
      <View style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
        {/* Rendered as plain text: messages are never interpreted as markup or links. */}
        <ThemedText tone={mine ? 'inverse' : 'ink'} selectable>
          {message.text}
        </ThemedText>
      </View>
      {showTime ? (
        <ThemedText type="caption" tone="stone" style={styles.time}>
          {message.createdAt ? formatRelativeTime(message.createdAt) : 'Sending…'}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    maxWidth: '82%',
    gap: 2,
  },
  left: {
    alignSelf: 'flex-start',
  },
  right: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  bubble: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: 20,
  },
  mine: {
    backgroundColor: Colors.coralInk,
    borderBottomRightRadius: 6,
  },
  theirs: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.line,
    borderBottomLeftRadius: 6,
  },
  time: {
    paddingHorizontal: 6,
  },
});
