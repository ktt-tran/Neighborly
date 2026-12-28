import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RequestRow } from '@/components/profile/request-row';
import { EmptyState } from '@/components/ui/empty-state';
import { IconButton } from '@/components/ui/icon-button';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Colors, Spacing } from '@/constants/theme';
import { useCurrentUser } from '@/providers/auth-provider';
import { subscribeToRentals } from '@/services/rentals';
import type { RentalRequest } from '@/types/models';

type Role = 'owner' | 'renter';

export default function RequestsScreen() {
  const router = useRouter();
  const me = useCurrentUser();
  const [role, setRole] = useState<Role>('owner');
  const [requests, setRequests] = useState<RentalRequest[]>([]);

  useEffect(() => subscribeToRentals(me.id, role, setRequests), [me.id, role]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.back}>
        <IconButton icon="chevron-back" label="Back" onPress={() => router.back()} />
      </View>
      <ScreenHeader title="Rental requests" />
      <SegmentedControl<Role>
        options={[
          { value: 'owner', label: 'For your tools' },
          { value: 'renter', label: 'You sent' },
        ]}
        value={role}
        onChange={setRole}
      />
      <FlatList
        data={requests}
        keyExtractor={(r) => r.id}
        renderItem={({ item }) => <RequestRow request={item} role={role} myId={me.id} />}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <EmptyState
            icon="receipt-outline"
            title={role === 'owner' ? 'No requests yet' : 'You haven’t requested anything'}
            body={
              role === 'owner'
                ? 'When a neighbor asks to borrow one of your tools, you can accept or decline it here.'
                : 'Find a tool on your feed, pick dates, and your request will show up here.'
            }
          />
        }
        contentContainerStyle={styles.content}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  back: {
    paddingHorizontal: Spacing.md,
  },
  content: {
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xl,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.line,
    marginHorizontal: Spacing.lg,
  },
});
