import { StyleSheet, View } from 'react-native';

import { Chip } from '@/components/ui/chip';
import { ThemedText } from '@/components/ui/themed-text';
import type { Category } from '@/constants/categories';
import { Spacing } from '@/constants/theme';

interface CategoryPickerProps {
  categories: Category[];
  value: string;
  onChange: (id: string) => void;
  error?: string | false;
  label?: string;
}

/** Wrapping chip grid; replaces the old dropdown so every option is visible at once. */
export function CategoryPicker({
  categories,
  value,
  onChange,
  error,
  label = 'Category',
}: CategoryPickerProps) {
  return (
    <View style={styles.wrapper} accessibilityRole="radiogroup" accessibilityLabel={label}>
      <ThemedText type="smallStrong">{label}</ThemedText>
      <View style={styles.grid}>
        {categories.map((c) => (
          <Chip
            key={c.id}
            label={c.label}
            icon={c.icon}
            selected={value === c.id}
            onPress={() => onChange(c.id)}
          />
        ))}
      </View>
      {error ? (
        <ThemedText type="caption" tone="danger">
          {error}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.xs,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
});
