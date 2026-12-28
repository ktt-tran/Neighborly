import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/ui/icon';
import { ThemedText } from '@/components/ui/themed-text';
import { Colors, Spacing } from '@/constants/theme';

interface MenuRowProps {
  icon: IconName;
  label: string;
  detail?: string;
  onPress: () => void;
  destructive?: boolean;
}

export function MenuRow({ icon, label, detail, onPress, destructive }: MenuRowProps) {
  const color = destructive ? Colors.danger : Colors.ink;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <Icon name={icon} size={22} color={color} />
      <View style={styles.text}>
        <ThemedText type="bodyStrong" style={{ color }}>
          {label}
        </ThemedText>
        {detail ? (
          <ThemedText type="caption" tone="stone">
            {detail}
          </ThemedText>
        ) : null}
      </View>
      {!destructive ? <Icon name="chevron-forward" size={18} color={Colors.pebble} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    minHeight: 60,
    paddingHorizontal: Spacing.lg,
  },
  pressed: {
    backgroundColor: Colors.coralWash,
  },
  text: {
    flex: 1,
  },
});
