import { StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { ThemedText } from '@/components/ui/themed-text';
import { Colors, Spacing } from '@/constants/theme';
import type { UserProfile } from '@/types/models';

const memberSince = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });

interface ProfileHeaderProps {
  profile: UserProfile;
  onEdit: () => void;
}

export function ProfileHeader({ profile, onEdit }: ProfileHeaderProps) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.top}>
        <Avatar name={profile.displayName} photoURL={profile.photoURL} size={84} />
        <Button label="Edit profile" variant="secondary" size="compact" onPress={onEdit} />
      </View>
      <ThemedText type="title" accessibilityRole="header">
        {profile.displayName}
      </ThemedText>
      <View style={styles.meta}>
        {profile.neighborhood ? (
          <View style={styles.metaItem}>
            <Icon name="location-outline" size={15} color={Colors.stone} />
            <ThemedText type="small" tone="stone">
              {profile.neighborhood}
            </ThemedText>
          </View>
        ) : null}
        {profile.createdAt ? (
          <View style={styles.metaItem}>
            <Icon name="home-outline" size={15} color={Colors.stone} />
            <ThemedText type="small" tone="stone">
              Neighbor since {memberSince.format(profile.createdAt)}
            </ThemedText>
          </View>
        ) : null}
      </View>
      {profile.bio ? (
        <ThemedText style={styles.bio}>{profile.bio}</ThemedText>
      ) : (
        <ThemedText tone="stone" style={styles.bio}>
          Add a short bio so neighbors know who they’re borrowing from.
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    gap: Spacing.xs,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: Spacing.md,
    rowGap: 4,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  bio: {
    marginTop: Spacing.xxs,
    maxWidth: 520,
  },
});
