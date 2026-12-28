import { StyleSheet, Text, type TextProps } from 'react-native';

import { Colors, Type } from '@/constants/theme';

const tones = {
  ink: Colors.ink,
  stone: Colors.stone,
  pebble: Colors.pebble,
  coral: Colors.coralInk,
  moss: Colors.mossInk,
  danger: Colors.danger,
  inverse: Colors.surface,
} as const;

export type ThemedTextProps = TextProps & {
  type?: keyof typeof Type;
  tone?: keyof typeof tones;
};

/** All app text goes through here so the type scale stays consistent. */
export function ThemedText({ style, type = 'body', tone = 'ink', ...rest }: ThemedTextProps) {
  return (
    <Text
      style={[styles[type], { color: tones[tone] }, style]}
      maxFontSizeMultiplier={1.6}
      {...rest}
    />
  );
}

const styles = StyleSheet.create(Type);
