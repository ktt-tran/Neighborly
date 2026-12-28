import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ListingTile } from '@/components/listing/listing-tile';
import { MenuRow } from '@/components/profile/menu-row';
import { ProfileHeader } from '@/components/profile/profile-header';
import { Button } from '@/components/ui/button';
import { ThemedText } from '@/components/ui/themed-text';
import { Colors, Spacing } from '@/constants/theme';
import { useCurrentUser } from '@/providers/auth-provider';
import { signOut } from '@/services/auth';
import { subscribeToUserListings } from '@/services/listings';
import type { Listing } from '@/types/models';

export default function ProfileScreen() {
  const router = useRouter();
  const profile = useCurrentUser();
  const { width } = useWindowDimensions();
  const [listings, setListings] = useState<Listing[]>([]);

  useEffect(() => subscribeToUserListings(profile.id, setListings), [profile.id]);

  const tileWidth = Math.min((width - Spacing.lg * 2 - Spacing.md) / 2, 240);

  const confirmSignOut = () =>
    Alert.alert('Sign out of Neighborly?', undefined, [
      { text: 'Stay signed in', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => signOut() },
    ]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ProfileHeader profile={profile} onEdit={() => router.push('/profile/edit')} />

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <ThemedText type="heading" accessibilityRole="header">
              Your tools
            </ThemedText>
            {listings.length > 0 ? (
              <ThemedText type="small" tone="stone">
                {listings.length} listed
              </ThemedText>
            ) : null}
          </View>

          {listings.length > 0 ? (
            <View style={styles.grid}>
              {listings.map((l) => (
                <View key={l.id} style={!l.available && styles.paused}>
                  <ListingTile
                    listing={{ ...l, distanceMi: null }}
                    width={tileWidth}
                    onPress={() => router.push({ pathname: '/listing/[id]', params: { id: l.id } })}
                  />
                  {!l.available ? (
                    <ThemedText type="caption" tone="stone">
                      Paused
                    </ThemedText>
                  ) : null}
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.emptyTools}>
              <ThemedText tone="stone">
                You haven’t listed anything yet. A ladder or drill you rarely use can help a
                neighbor this weekend.
              </ThemedText>
              <Button label="List your first tool" onPress={() => router.navigate('/post')} />
            </View>
          )}
        </View>

        <View style={styles.menu}>
          <MenuRow
            icon="receipt-outline"
            label="Rental requests"
            detail="Accept, decline or track requests"
            onPress={() => router.push('/requests')}
          />
          <MenuRow icon="log-out-outline" label="Sign out" onPress={confirmSignOut} destructive />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  scroll: {
    paddingBottom: Spacing.xxl,
    gap: Spacing.xl,
  },
  section: {
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  paused: {
    opacity: 0.6,
  },
  emptyTools: {
    gap: Spacing.md,
  },
  menu: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.line,
    backgroundColor: Colors.surface,
  },
});
