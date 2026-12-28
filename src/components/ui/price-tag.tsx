import { StyleSheet, View, type ViewStyle } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';
import { formatPrice } from '@/utils/format';

import { ThemedText } from './themed-text';

interface PriceTagProps {
  amount: number;
  /** "lg" for detail pages, "md" on cards, "sm" for map pins. */
  size?: 'sm' | 'md' | 'lg';
  tilt?: boolean;
  style?: ViewStyle;
}

const sizes = {
  sm: { font: 15, pad: 7, hole: 5, unit: 10 },
  md: { font: 19, pad: 9, hole: 6, unit: 11 },
  lg: { font: 30, pad: 14, hole: 8, unit: 14 },
};

/**
 * Neighborly's signature element: a manila hardware-store price tag with a
 * punched hole. Used on listing photos, the detail page and map pins.
 */
export function PriceTag({ amount, size = 'md', tilt = true, style }: PriceTagProps) {
  const s = sizes[size];

  return (
    <View
      accessible
      accessibilityLabel={`${formatPrice(amount)} per day`}
      style={[
        styles.tag,
        { paddingLeft: s.pad + s.hole * 2, paddingRight: s.pad, paddingVertical: s.pad * 0.55 },
        tilt && styles.tilt,
        style,
      ]}>
      <View
        style={[
          styles.hole,
          { width: s.hole, height: s.hole, borderRadius: s.hole / 2, left: s.pad * 0.7 },
        ]}
      />
      <ThemedText style={[styles.amount, { fontSize: s.font, lineHeight: s.font * 1.1 }]}>
        {formatPrice(amount)}
      </ThemedText>
      <ThemedText style={[styles.unit, { fontSize: s.unit }]}>/day</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    flexDirection: 'row',
    alignItems: 'baseline',
    alignSelf: 'flex-start',
    backgroundColor: Colors.manila,
    borderColor: Colors.manilaEdge,
    borderWidth: 1,
    borderTopLeftRadius: 4,
    borderBottomLeftRadius: 4,
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
  },
  tilt: {
    transform: [{ rotate: '-3deg' }],
  },
  hole: {
    position: 'absolute',
    top: '50%',
    marginTop: -3,
    backgroundColor: Colors.paper,
    borderWidth: 1,
    borderColor: Colors.manilaEdge,
  },
  amount: {
    fontFamily: Fonts.display,
    color: Colors.mossInk,
    letterSpacing: -0.4,
  },
  unit: {
    fontFamily: Fonts.bodySemiBold,
    color: Colors.stone,
    marginLeft: 2,
  },
});
