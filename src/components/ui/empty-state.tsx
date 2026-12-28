import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';

import { Icon, type IconName } from './icon';
import { ThemedText } from './themed-text';

interface EmptyStateProps {
  icon: IconName;
  title: string;
  body: string;
  action?: ReactNode;
}

/** Empty screens point to the next step rather than just saying "nothing here". */
export function EmptyState({ icon, title, body, action }: EmptyStateProps) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.badge}>
        <Icon name={icon} size={28} color={Colors.coralInk} />
      </View>
      <ThemedText type="heading" style={styles.center}>
        {title}
      </ThemedText>
      <ThemedText tone="stone" style={[styles.center, styles.body]}>
        {body}
      </ThemedText>
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.xxl,
    gap: Spacing.xs,
  },
  badge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.coralWash,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  center: {
    textAlign: 'center',
  },
  body: {
    maxWidth: 300,
  },
  action: {
    marginTop: Spacing.md,
    alignSelf: 'stretch',
  },
});
