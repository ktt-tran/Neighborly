import { useEffect, useState } from 'react';

import {
  subscribeToConversation,
  subscribeToConversations,
  subscribeToMessages,
} from '@/services/messages';
import type { Conversation, Message } from '@/types/models';

export function useConversations(uid: string) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(
    () =>
      subscribeToConversations(uid, (next) => {
        // Hide threads that were opened but never used.
        setConversations(next.filter((c) => c.lastMessage));
        setLoading(false);
      }),
    [uid],
  );

  return { conversations, loading };
}

export function useChat(conversationId: string | undefined) {
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!conversationId) return;
    const stopConversation = subscribeToConversation(conversationId, (c) => {
      setConversation(c);
      setLoading(false);
    });
    const stopMessages = subscribeToMessages(conversationId, setMessages);
    return () => {
      stopConversation();
      stopMessages();
    };
  }, [conversationId]);

  return { conversation, messages, loading };
}

/** The other person in a two-person conversation. */
export function otherParticipant(conversation: Conversation, myId: string) {
  const otherId = conversation.participants.find((p) => p !== myId) ?? '';
  return {
    id: otherId,
    name: conversation.participantInfo[otherId]?.name ?? 'Neighbor',
    photoURL: conversation.participantInfo[otherId]?.photoURL ?? null,
  };
}
