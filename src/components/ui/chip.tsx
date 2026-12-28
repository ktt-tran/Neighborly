import { Pressable, StyleSheet } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';

import { Icon, type IconName } from './icon';
import { ThemedText } from './themed-text';

interface ChipProps {
  label: string;
  selected?: boolean;
  icon?: IconName;
  onPress: () => void;
}

export function Chip({ label, selected = false, icon, onPress }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      hitSlop={4}
      style={({ pressed }) => [styles.chip, selected && styles.selected, pressed && styles.pressed]}>
      {icon ? <Icon name={icon} size={16} color={selected ? Colors.surface : Colors.stone} /> : null}
      <ThemedText type="smallStrong" tone={selected ? 'inverse' : 'ink'}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 38,
    paddingHorizontal: Spacing.sm + 2,
    borderRadius: Radius.chip,
    borderWidth: 1,
    borderColor: Colors.line,
    backgroundColor: Colors.surface,
  },
  selected: {
    backgroundColor: Colors.ink,
    borderColor: Colors.ink,
  },
  pressed: {
    opacity: 0.8,
  },
});
