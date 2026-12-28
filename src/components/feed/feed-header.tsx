import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/ui/avatar';
import { Icon } from '@/components/ui/icon';
import { ThemedText } from '@/components/ui/themed-text';
import { Colors, Spacing } from '@/constants/theme';
import type { UserProfile } from '@/types/models';
import { greeting } from '@/utils/format';

interface FeedHeaderProps {
  profile: UserProfile;
  locationStatus: 'loading' | 'granted' | 'denied' | 'error';
  onEnableLocation: () => void;
}

export function FeedHeader({ profile, locationStatus, onEnableLocation }: FeedHeaderProps) {
  const router = useRouter();
  const firstName = profile.displayName.split(' ')[0];
  const needsLocation = locationStatus === 'denied' || locationStatus === 'error';

  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <ThemedText type="small" tone="stone">
          {greeting()}, {firstName}
        </ThemedText>
        <ThemedText type="title" accessibilityRole="header">
          What do you need today?
        </ThemedText>
        {needsLocation ? (
          <Pressable onPress={onEnableLocation} accessibilityRole="button" style={styles.location}>
            <Icon name="navigate-circle-outline" size={16} color={Colors.coralInk} />
            <ThemedText type="smallStrong" tone="coral">
              Turn on location to sort by distance
            </ThemedText>
          </Pressable>
        ) : profile.neighborhood ? (
          <View style={styles.location}>
            <Icon name="location-outline" size={16} color={Colors.stone} />
            <ThemedText type="small" tone="stone">
              {profile.neighborhood}
            </ThemedText>
          </View>
        ) : null}
      </View>
      <Pressable
        onPress={() => router.navigate('/profile')}
        accessibilityRole="button"
        accessibilityLabel="Your profile">
        <Avatar name={profile.displayName} photoURL={profile.photoURL} size={44} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  text: {
    flex: 1,
    gap: 4,
  },
  location: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
});
