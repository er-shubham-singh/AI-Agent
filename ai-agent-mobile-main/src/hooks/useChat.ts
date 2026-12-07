import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useToast } from '@/components/ui/Toast';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import type { ChatConversation, ChatConversationDetail } from '@/types/chat';

/** The chats of the signed-in person, newest first. */
export function useConversations() {
  return useQuery({
    queryKey: ['chat', 'conversations'],
    queryFn: async () =>
      (await api.get<{ items: ChatConversation[] }>('/chat/conversations')).data.items,
  });
}

/** One chat with all of its messages. */
export function useConversation(id: string | null) {
  return useQuery({
    queryKey: ['chat', 'conversation', id],
    queryFn: async () =>
      (await api.get<ChatConversationDetail>(`/chat/conversations/${id}`)).data,
    enabled: !!id,
  });
}

export function useCreateConversation() {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: async (title?: string) =>
      (await api.post<ChatConversation>('/chat/conversations', { title })).data,
    onSuccess: (conversation) => {
      // The new chat has no messages yet, so it can be shown right away.
      queryClient.setQueryData<ChatConversationDetail>(
        ['chat', 'conversation', conversation.id],
        { conversation, messages: [] },
      );
      queryClient.invalidateQueries({ queryKey: ['chat', 'conversations'] });
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Could not start a chat')),
  });
}

export function useDeleteConversation() {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/chat/conversations/${id}`);
      return id;
    },
    onSuccess: (id) => {
      queryClient.removeQueries({ queryKey: ['chat', 'conversation', id] });
      queryClient.invalidateQueries({ queryKey: ['chat', 'conversations'] });
      toast.success('Chat deleted');
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Could not delete the chat')),
  });
}
