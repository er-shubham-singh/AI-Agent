import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ChatWorkspace } from '@/components/chat/chat-workspace';
import type { ChatConversation, ChatMessage } from '@/types/chat';

const { streamMock, createMutate, deleteMutate, chatState } = vi.hoisted(() => ({
  streamMock: vi.fn(),
  createMutate: vi.fn(),
  deleteMutate: vi.fn(),
  chatState: {
    conversations: [] as ChatConversation[],
    messages: [] as ChatMessage[],
  },
}));

vi.mock('@/lib/chat-stream', () => ({
  streamChatMessage: streamMock,
}));

vi.mock('@/hooks/useChat', async () => {
  const { useQuery, useQueryClient } = await import('@tanstack/react-query');

  return {
    useConversations: () => ({ data: chatState.conversations }),
    // The real hook reads the chat from the query cache, and so does this one.
    useConversation: (id: string | null) => {
      const client = useQueryClient();
      return useQuery({
        queryKey: ['chat', 'conversation', id],
        queryFn: async () =>
          (client.getQueryData(['chat', 'conversation', id]) as
            | { conversation: ChatConversation; messages: ChatMessage[] }
            | undefined) ?? {
            conversation: chatState.conversations[0],
            messages: chatState.messages,
          },
        enabled: !!id,
        staleTime: Infinity,
      });
    },
    useCreateConversation: () => ({ mutateAsync: createMutate }),
    useDeleteConversation: () => ({ mutateAsync: deleteMutate }),
  };
});

const conversation: ChatConversation = {
  id: 'CHT-1001',
  title: 'Open tickets',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:01.000Z',
};

function renderWorkspace() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <ChatWorkspace />
    </QueryClientProvider>,
  );
}

describe('ChatWorkspace', () => {
  beforeEach(() => {
    streamMock.mockReset();
    createMutate.mockReset();
    deleteMutate.mockReset();
    chatState.conversations = [];
    chatState.messages = [];
    createMutate.mockResolvedValue(conversation);
  });

  it('starts with an empty state and the suggestions', () => {
    renderWorkspace();

    expect(screen.getByText('Ask about your workspace')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Which tickets are waiting for approval?' })).toBeInTheDocument();
  });

  it('lists the chats on the left', () => {
    chatState.conversations = [conversation];

    renderWorkspace();

    expect(screen.getByRole('button', { name: 'Open tickets' })).toBeInTheDocument();
  });

  it('sends the question and shows the answer as it arrives', async () => {
    const user = userEvent.setup();
    chatState.conversations = [conversation];

    streamMock.mockImplementation(
      async (
        _id: string,
        _message: string,
        handlers: {
          onUserMessage?: (message: ChatMessage) => void;
          onDelta: (text: string) => void;
        },
      ) => {
        handlers.onUserMessage?.({
          id: 'm1',
          role: 'user',
          content: 'How many tickets are open?',
          createdAt: '2026-01-01T00:00:00.000Z',
        });
        handlers.onDelta('There are ');
        handlers.onDelta('three open tickets.');
        // The answer stays open, so the streamed text stays on screen.
        await new Promise(() => {});
      },
    );

    renderWorkspace();

    await user.type(screen.getByLabelText('Message the assistant'), 'How many tickets are open?');
    await user.click(screen.getByRole('button', { name: 'Send message' }));

    await waitFor(() => {
      expect(streamMock).toHaveBeenCalledWith(
        'CHT-1001',
        'How many tickets are open?',
        expect.anything(),
        expect.anything(),
      );
    });

    expect(screen.getByText('There are three open tickets.')).toBeInTheDocument();
  });

  it('starts a chat when there is none yet', async () => {
    const user = userEvent.setup();

    streamMock.mockImplementation(async () => {});

    renderWorkspace();

    await user.type(screen.getByLabelText('Message the assistant'), 'Hello');
    await user.click(screen.getByRole('button', { name: 'Send message' }));

    await waitFor(() => {
      expect(createMutate).toHaveBeenCalled();
    });
    expect(streamMock).toHaveBeenCalledWith(
      'CHT-1001',
      'Hello',
      expect.anything(),
      expect.anything(),
    );
  });

  it('sends with the Enter key', async () => {
    const user = userEvent.setup();
    chatState.conversations = [conversation];
    streamMock.mockImplementation(async () => {});

    renderWorkspace();

    await user.type(screen.getByLabelText('Message the assistant'), 'Hello{Enter}');

    await waitFor(() => {
      expect(streamMock).toHaveBeenCalled();
    });
  });
});
