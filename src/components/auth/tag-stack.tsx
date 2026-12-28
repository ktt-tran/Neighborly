import { StyleSheet, View } from 'react-native';

import { PriceTag } from '@/components/ui/price-tag';
import { ThemedText } from '@/components/ui/themed-text';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';

const SAMPLES = [
  { name: 'Cordless drill', who: 'Sarah, 2 doors down', price: 8, rotate: '-4deg', offset: 0 },
  { name: 'Lawn mower', who: 'Mike, across the street', price: 15, rotate: '3deg', offset: 36 },
  { name: '24 ft ladder', who: 'David, on Elm St', price: 12, rotate: '-2deg', offset: 12 },
];

/** Welcome-screen hero: a loose stack of listing tags, as if pinned to a shop wall. */
export function TagStack() {
  return (
    <View style={styles.wrapper} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {SAMPLES.map((s) => (
        <View
          key={s.name}
          style={[styles.card, { transform: [{ rotate: s.rotate }], marginLeft: s.offset }]}>
          <View style={styles.text}>
            <ThemedText type="subheading">{s.name}</ThemedText>
            <ThemedText type="caption" tone="stone">
              {s.who}
            </ThemedText>
          </View>
          <PriceTag amount={s.price} tilt={false} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 2,
    paddingVertical: Spacing.md,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    width: '86%',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.card,
    backgroundColor: Colors.surface,
    ...Shadow.resting,
  },
  text: {
    flex: 1,
  },
});
