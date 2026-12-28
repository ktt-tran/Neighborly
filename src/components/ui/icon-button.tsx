import { Pressable, StyleSheet } from 'react-native';

import { Colors, Shadow } from '@/constants/theme';

import { Icon, type IconName } from './icon';

interface IconButtonProps {
  icon: IconName;
  label: string;
  onPress: () => void;
  /** "floating" adds a shadow for use over photos and maps. */
  variant?: 'plain' | 'floating';
  size?: number;
}

export function IconButton({ icon, label, onPress, variant = 'plain', size = 44 }: IconButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={({ pressed }) => [
        styles.base,
        { width: size, height: size, borderRadius: size / 2 },
        variant === 'floating' && styles.floating,
        pressed && styles.pressed,
      ]}>
      <Icon name={icon} size={Math.round(size * 0.48)} color={Colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.line,
  },
  floating: {
    borderColor: 'transparent',
    ...Shadow.lifted,
  },
  pressed: {
    opacity: 0.75,
  },
});
