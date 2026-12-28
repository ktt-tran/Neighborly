import { ActivityIndicator, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';

import { Icon, type IconName } from './icon';
import { ThemedText } from './themed-text';

type Variant = 'primary' | 'secondary' | 'quiet' | 'danger';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  size?: 'regular' | 'compact';
  style?: ViewStyle;
  accessibilityHint?: string;
}

const palette: Record<Variant, { bg: string; fg: string; border: string }> = {
  // Ink on coral keeps the brand color while passing WCAG AA (white on coral does not).
  primary: { bg: Colors.coral, fg: Colors.ink, border: Colors.coral },
  secondary: { bg: Colors.surface, fg: Colors.ink, border: Colors.line },
  quiet: { bg: 'transparent', fg: Colors.coralInk, border: 'transparent' },
  danger: { bg: Colors.dangerWash, fg: Colors.danger, border: Colors.dangerWash },
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  size = 'regular',
  style,
  accessibilityHint,
}: ButtonProps) {
  const colors = palette[variant];
  const inactive = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        size === 'compact' && styles.compact,
        { backgroundColor: colors.bg, borderColor: colors.border },
        pressed && styles.pressed,
        inactive && styles.inactive,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={colors.fg} />
      ) : (
        <View style={styles.content}>
          {icon ? <Icon name={icon} size={size === 'compact' ? 16 : 19} color={colors.fg} /> : null}
          <ThemedText
            type={size === 'compact' ? 'smallStrong' : 'bodyStrong'}
            style={{ color: colors.fg }}
            numberOfLines={1}>
            {label}
          </ThemedText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 54,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.control,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compact: {
    minHeight: 40,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.chip,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.92,
  },
  inactive: {
    opacity: 0.55,
  },
});
