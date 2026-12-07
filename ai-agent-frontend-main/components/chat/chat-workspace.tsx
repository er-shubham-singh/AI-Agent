'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Bot, Loader2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

import { ChatBubble } from '@/components/chat/chat-bubble';
import { ChatComposer } from '@/components/chat/chat-composer';
import { ChatConversations } from '@/components/chat/chat-conversations';
import { EmptyState } from '@/components/shared/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import {
  useConversation,
  useConversations,
  useCreateConversation,
  useDeleteConversation,
} from '@/hooks/useChat';
import { streamChatMessage } from '@/lib/chat-stream';
import { getErrorMessage } from '@/lib/errors';
import { chatToolLabel, type ChatConversation, type ChatConversationDetail, type ChatMessage } from '@/types/chat';

const starters = [
  'Which tickets are waiting for approval?',
  'How many runs failed, and why?',
  'What does the triage agent do?',
  'Show me the newest extractions',
];

export function ChatWorkspace() {
  const queryClient = useQueryClient();

  const conversations = useConversations();
  const createConversation = useCreateConversation();
  const deleteConversation = useDeleteConversation();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [streaming, setStreaming] = useState(false);
  const [liveText, setLiveText] = useState('');
  const [liveTool, setLiveTool] = useState<string | null>(null);
  const [pendingUser, setPendingUser] = useState<ChatMessage | null>(null);

  const listRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const conversationList = conversations.data ?? [];
  // Without a choice the most recent chat is open.
  const activeId = selectedId ?? conversationList[0]?.id ?? null;

  const conversation = useConversation(activeId);
  const messages = conversation.data?.messages ?? [];

  // Stop the answer if the workspace goes away.
  useEffect(() => () => abortRef.current?.abort(), []);

  const upsertMessage = useCallback(
    (conversationId: string, message: ChatMessage) => {
      queryClient.setQueryData<ChatConversationDetail>(
        ['chat', 'conversation', conversationId],
        (old) => {
          if (!old) return old;
          const exists = old.messages.some((item) => item.id === message.id);
          return {
            ...old,
            messages: exists
              ? old.messages.map((item) => (item.id === message.id ? message : item))
              : [...old.messages, message],
          };
        },
      );
    },
    [queryClient],
  );

  const setConversation = useCallback(
    (conversationId: string, next: ChatConversation) => {
      queryClient.setQueryData<ChatConversationDetail>(
        ['chat', 'conversation', conversationId],
        (old) => (old ? { ...old, conversation: next } : old),
      );
    },
    [queryClient],
  );

  const send = useCallback(
    async (text: string) => {
      if (streaming) return;

      setStreaming(true);
      setLiveText('');
      setLiveTool(null);
      setPendingUser({
        id: `pending-${Date.now()}`,
        role: 'user',
        content: text,
        createdAt: new Date().toISOString(),
      });

      let conversationId = activeId;
      if (!conversationId) {
        const created = await createConversation.mutateAsync(undefined).catch(() => null);
        if (!created) {
          setStreaming(false);
          setPendingUser(null);
          return;
        }
        conversationId = created.id;
        setSelectedId(created.id);
      }

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        await streamChatMessage(
          conversationId,
          text,
          {
            onUserMessage: (message) => {
              setPendingUser(null);
              upsertMessage(conversationId, message);
            },
            onDelta: (delta) => setLiveText((previous) => previous + delta),
            onTool: (name) => setLiveTool(name),
            onDone: (message, next) => {
              setLiveText('');
              setLiveTool(null);
              upsertMessage(conversationId, message);
              setConversation(conversationId, next);
              queryClient.invalidateQueries({ queryKey: ['chat', 'conversations'] });
            },
            onError: (message) => {
              setLiveText('');
              setLiveTool(null);
              toast.error(message);
            },
          },
          controller.signal,
        );
      } catch (error) {
        if (!controller.signal.aborted) {
          toast.error(getErrorMessage(error, 'The assistant could not answer'));
        }
        setLiveText('');
        setLiveTool(null);
        setPendingUser(null);
      } finally {
        setStreaming(false);
        abortRef.current = null;
      }
    },
    [activeId, createConversation, queryClient, setConversation, streaming, upsertMessage],
  );

  const startNew = useCallback(async () => {
    const created = await createConversation.mutateAsync(undefined).catch(() => null);
    if (created) setSelectedId(created.id);
  }, [createConversation]);

  const remove = useCallback(
    async (id: string) => {
      await deleteConversation.mutateAsync(id).catch(() => null);
      if (id === activeId) setSelectedId(null);
    },
    [activeId, deleteConversation],
  );

  // Keep the newest message in view while the answer streams in.
  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages.length, liveText, liveTool, pendingUser]);

  const isEmpty = !activeId || (messages.length === 0 && !pendingUser && !liveText);

  return (
    <div className="grid gap-4 lg:grid-cols-[15rem_1fr]">
      <div className="hidden lg:block lg:h-[calc(100dvh-17rem)]">
        <ChatConversations
          conversations={conversationList}
          activeId={activeId}
          onSelect={setSelectedId}
          onNew={startNew}
          onDelete={remove}
        />
      </div>

      <section
        aria-label="AI assistant"
        className="flex h-[calc(100dvh-17rem)] min-h-[28rem] flex-col overflow-hidden rounded-xl border bg-card"
      >
        <header className="flex items-center gap-2.5 border-b bg-linear-to-r from-brand-soft to-card px-4 py-3">
          <span className="bg-brand-gradient shadow-brand flex size-8 shrink-0 items-center justify-center rounded-lg text-white">
            <Bot className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">AI assistant</p>
            <p className="text-[11px] text-muted-foreground">
              Reads your tickets, runs, workflows, and extractions
            </p>
          </div>
        </header>

        <div
          ref={listRef}
          role="log"
          aria-live="polite"
          aria-relevant="additions"
          className="flex-1 space-y-3 overflow-y-auto p-4"
        >
          {conversation.isLoading && activeId && (
            <div className="space-y-3">
              <Skeleton className="h-12 w-2/3" />
              <Skeleton className="h-16 w-3/4" />
            </div>
          )}

          {isEmpty && (
            <EmptyState
              icon={Sparkles}
              title="Ask about your workspace"
              description="I can look at your tickets, agent runs, workflows, and extractions, then answer with the real numbers."
              className="h-full"
            >
              <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                {starters.map((label) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => send(label)}
                    className="rounded-full border bg-card px-2.5 py-1 text-[11px] text-muted-foreground transition-colors hover:border-brand-1/40 hover:bg-brand-soft hover:text-brand-1"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </EmptyState>
          )}

          {messages.map((message) => (
            <ChatBubble key={message.id} message={message} />
          ))}

          {pendingUser && <ChatBubble message={pendingUser} />}

          {liveTool && (
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Loader2 className="size-3 animate-spin" />
              {chatToolLabel(liveTool)}
            </p>
          )}

          {liveText && (
            <ChatBubble
              message={{
                id: 'streaming',
                role: 'assistant',
                content: liveText,
                createdAt: new Date().toISOString(),
              }}
              streaming
            />
          )}
        </div>

        <ChatComposer onSend={send} onStop={() => abortRef.current?.abort()} busy={streaming} />
      </section>
    </div>
  );
}
