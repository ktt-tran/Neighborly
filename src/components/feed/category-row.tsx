import { ScrollView, StyleSheet } from 'react-native';

import { Chip } from '@/components/ui/chip';
import type { Category } from '@/constants/categories';
import { Spacing } from '@/constants/theme';

interface CategoryRowProps {
  categories: Category[];
  selected: string | null;
  onSelect: (id: string | null) => void;
}

export function CategoryRow({ categories, selected, onSelect }: CategoryRowProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      accessibilityRole="tablist">
      <Chip label="All" selected={selected === null} onPress={() => onSelect(null)} />
      {categories.map((c) => (
        <Chip
          key={c.id}
          label={c.label}
          icon={c.icon}
          selected={selected === c.id}
          onPress={() => onSelect(selected === c.id ? null : c.id)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: Spacing.xs,
    paddingHorizontal: Spacing.lg,
  },
});
