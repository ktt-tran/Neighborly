import { useRouter } from 'expo-router';
import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ConversationRow } from '@/components/messages/conversation-row';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Colors, Spacing } from '@/constants/theme';
import { useConversations } from '@/hooks/use-conversations';
import { useCurrentUser } from '@/providers/auth-provider';

export default function MessagesScreen() {
  const router = useRouter();
  const me = useCurrentUser();
  const { conversations, loading } = useConversations(me.id);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScreenHeader
        title="Messages"
        right={
          <Button
            label="Requests"
            icon="receipt-outline"
            variant="secondary"
            size="compact"
            onPress={() => router.push('/requests')}
          />
        }
      />
      {loading ? (
        <ActivityIndicator color={Colors.coral} style={styles.loading} />
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(c) => c.id}
          renderItem={({ item }) => (
            <ConversationRow
              conversation={item}
              myId={me.id}
              onPress={() => router.push({ pathname: '/chat/[id]', params: { id: item.id } })}
            />
          )}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={
            <EmptyState
              icon="chatbubbles-outline"
              title="No conversations yet"
              body="When you request a tool or someone asks about yours, the chat shows up here."
              action={<Button label="Browse tools" onPress={() => router.navigate('/')} />}
            />
          }
          contentContainerStyle={styles.content}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  loading: {
    marginTop: Spacing.xxl,
  },
  content: {
    paddingBottom: Spacing.xl,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.line,
    marginLeft: Spacing.lg + 52 + Spacing.sm,
  },
});
