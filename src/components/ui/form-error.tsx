import { StyleSheet, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';

import { Icon } from './icon';
import { ThemedText } from './themed-text';

/** Inline banner for a form-level error (e.g. a failed sign-in). */
export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <View style={styles.banner} accessibilityRole="alert" accessibilityLiveRegion="assertive">
      <Icon name="alert-circle" size={18} color={Colors.danger} />
      <ThemedText type="small" tone="danger" style={styles.text}>
        {message}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    gap: Spacing.xs,
    alignItems: 'flex-start',
    padding: Spacing.sm,
    borderRadius: Radius.control,
    backgroundColor: Colors.dangerWash,
  },
  text: {
    flex: 1,
  },
});
