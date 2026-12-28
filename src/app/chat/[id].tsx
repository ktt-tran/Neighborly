import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Composer } from '@/components/messages/composer';
import { MessageBubble } from '@/components/messages/message-bubble';
import { Avatar } from '@/components/ui/avatar';
import { EmptyState } from '@/components/ui/empty-state';
import { IconButton } from '@/components/ui/icon-button';
import { ThemedText } from '@/components/ui/themed-text';
import { Colors, Spacing } from '@/constants/theme';
import { otherParticipant, useChat } from '@/hooks/use-conversations';
import { useCurrentUser } from '@/providers/auth-provider';
import { sendMessage } from '@/services/messages';
import type { Message } from '@/types/models';
import { publicName } from '@/utils/format';

const TIME_GAP_MS = 10 * 60 * 1000;

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const me = useCurrentUser();
  const { conversation, messages, loading } = useChat(id);
  const listRef = useRef<FlatList<Message>>(null);

  if (loading) {
    return <ActivityIndicator color={Colors.coral} style={styles.loading} />;
  }

  if (!conversation || !conversation.participants.includes(me.id)) {
    return (
      <SafeAreaView style={styles.safe}>
        <EmptyState
          icon="chatbubble-outline"
          title="Conversation not found"
          body="It may have been removed, or you don’t have access to it."
        />
      </SafeAreaView>
    );
  }

  const other = otherParticipant(conversation, me.id);

  // Show a timestamp under the last message in each burst.
  const showTime = (index: number) => {
    const current = messages[index];
    const next = messages[index + 1];
    if (!current) return false;
    if (!next || next.senderId !== current.senderId) return true;
    const a = current.createdAt?.getTime();
    const b = next.createdAt?.getTime();
    // Messages still sending have no server time yet; group them with the burst.
    return a !== undefined && b !== undefined && b - a > TIME_GAP_MS;
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <IconButton icon="chevron-back" label="Back" onPress={() => router.back()} />
        <Avatar name={other.name} photoURL={other.photoURL} size={40} />
        <Pressable
          style={styles.headerText}
          accessibilityRole="link"
          onPress={() =>
            router.push({ pathname: '/listing/[id]', params: { id: conversation.listingId } })
          }>
          <ThemedText type="subheading" numberOfLines={1}>
            {publicName(other.name)}
          </ThemedText>
          <ThemedText type="caption" tone="coral" numberOfLines={1}>
            {conversation.listingTitle}
          </ThemedText>
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(m) => m.id}
          renderItem={({ item, index }) => (
            <MessageBubble message={item} mine={item.senderId === me.id} showTime={showTime(index)} />
          )}
          contentContainerStyle={styles.messages}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
          keyboardDismissMode="interactive"
          ListEmptyComponent={
            <ThemedText type="small" tone="stone" style={styles.hint}>
              Say hi and ask anything about the {conversation.listingTitle}.
            </ThemedText>
          }
        />
        <Composer onSend={(text) => sendMessage(conversation.id, me.id, text)} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  flex: {
    flex: 1,
  },
  loading: {
    flex: 1,
    backgroundColor: Colors.paper,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: Colors.line,
  },
  headerText: {
    flex: 1,
  },
  messages: {
    padding: Spacing.md,
    gap: Spacing.xs,
    flexGrow: 1,
  },
  hint: {
    textAlign: 'center',
    marginTop: Spacing.xl,
  },
});
