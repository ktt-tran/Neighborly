import { StyleSheet, View } from 'react-native';

import { Colors, Radius } from '@/constants/theme';

import type { DateFieldProps } from './date-field';
import { ThemedText } from './themed-text';

const toInputValue = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Web fallback: the native date picker module doesn't run in browsers. */
export function DateField({ label, value, onChange, minimumDate, maximumDate }: DateFieldProps) {
  return (
    <View style={styles.field}>
      <ThemedText type="smallStrong">{label}</ThemedText>
      <input
        type="date"
        aria-label={label}
        value={toInputValue(value)}
        min={minimumDate ? toInputValue(minimumDate) : undefined}
        max={maximumDate ? toInputValue(maximumDate) : undefined}
        onChange={(e) => {
          const [y, m, d] = e.target.value.split('-').map(Number);
          if (y && m && d) onChange(new Date(y, m - 1, d));
        }}
        style={{
          minHeight: 48,
          padding: '0 12px',
          borderRadius: Radius.control,
          border: `1.5px solid ${Colors.line}`,
          background: Colors.surface,
          color: Colors.ink,
          fontFamily: 'Figtree_600SemiBold',
          fontSize: 16,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flex: 1,
    gap: 6,
  },
});
