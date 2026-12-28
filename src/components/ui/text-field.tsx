import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';

import { ThemedText } from './themed-text';

interface TextFieldProps extends TextInputProps {
  label: string;
  error?: string | false;
  hint?: string;
  /** Shows a live character count when maxLength is also set. */
  showCount?: boolean;
}

export function TextField({
  label,
  error,
  hint,
  showCount,
  multiline,
  maxLength,
  value,
  style,
  onFocus,
  onBlur,
  ...inputProps
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrapper}>
      <View style={styles.labelRow}>
        <ThemedText type="smallStrong">{label}</ThemedText>
        {showCount && maxLength ? (
          <ThemedText type="caption" tone="stone">
            {value?.length ?? 0}/{maxLength}
          </ThemedText>
        ) : null}
      </View>
      <TextInput
        {...inputProps}
        value={value}
        maxLength={maxLength}
        multiline={multiline}
        accessibilityLabel={label}
        placeholderTextColor={Colors.pebble}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[
          styles.input,
          multiline && styles.multiline,
          focused && styles.focused,
          !!error && styles.invalid,
          style,
        ]}
      />
      {error ? (
        <ThemedText type="caption" tone="danger" accessibilityLiveRegion="polite">
          {error}
        </ThemedText>
      ) : hint ? (
        <ThemedText type="caption" tone="stone">
          {hint}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  input: {
    minHeight: 52,
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
    borderRadius: Radius.control,
    borderWidth: 1.5,
    borderColor: Colors.line,
    backgroundColor: Colors.surface,
    fontFamily: Fonts.body,
    fontSize: 16,
    color: Colors.ink,
  },
  multiline: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
  focused: {
    borderColor: Colors.ink,
  },
  invalid: {
    borderColor: Colors.danger,
  },
});
