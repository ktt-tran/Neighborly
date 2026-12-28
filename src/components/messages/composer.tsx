import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/icon';
import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { LIMITS } from '@/utils/validation';

interface ComposerProps {
  onSend: (text: string) => Promise<void>;
}

export function Composer({ onSend }: ComposerProps) {
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const canSend = text.trim().length > 0 && !sending;

  const send = async () => {
    if (!canSend) return;
    const draft = text;
    setText('');
    setSending(true);
    try {
      await onSend(draft);
    } catch {
      setText(draft); // put it back so nothing is lost
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, Spacing.sm) }]}>
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder="Write a message"
        placeholderTextColor={Colors.pebble}
        accessibilityLabel="Message"
        multiline
        maxLength={LIMITS.messageMax}
        style={styles.input}
      />
      <Pressable
        onPress={send}
        disabled={!canSend}
        accessibilityRole="button"
        accessibilityLabel="Send message"
        accessibilityState={{ disabled: !canSend }}
        style={[styles.send, !canSend && styles.sendDisabled]}>
        <Icon name="arrow-up" size={22} color={canSend ? Colors.ink : Colors.surface} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.line,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    paddingHorizontal: Spacing.md,
    paddingTop: 11,
    paddingBottom: 11,
    borderRadius: Radius.sheet,
    backgroundColor: Colors.paper,
    borderWidth: 1,
    borderColor: Colors.line,
    fontFamily: Fonts.body,
    fontSize: 16,
    color: Colors.ink,
  },
  send: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.coral,
  },
  sendDisabled: {
    backgroundColor: Colors.pebble,
  },
});
