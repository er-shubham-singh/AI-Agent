'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowUp, Bot, MessageSquare, Send, Sparkles, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';

import { useConversation, useCreateConversation, useDeleteConversation } from '@/hooks/useChat';
import { useLocalStore } from '@/hooks/use-local-store';
import { streamChatMessage } from '@/lib/chat-stream';
import { getErrorMessage } from '@/lib/errors';
import { cn } from '@/lib/utils';
import { chatToolLabel, type ChatMessage } from '@/types/chat';

const STORE_KEY = 'agent-platform:chat-conversation';

const starters = [
  'Which tickets are open right now?',
  'Which runs are waiting for approval?',
  'How many extractions failed?',
];

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1 py-1" aria-label="Assistant is typing">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60"
          style={{ animationDelay: `${i * 120}ms` }}
        />
      ))}
    </span>
  );
}

function StarterChip({ label, onSelect }: { label: string; onSelect: () => void }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="rounded-full border bg-card px-2.5 py-1 text-[11px] text-muted-foreground transition-colors hover:border-brand-1/40 hover:bg-brand-soft hover:text-brand-1"
    >
      {label}
    </button>
  );
}

function Bubble({ message, streaming }: { message: ChatMessage; streaming?: boolean }) {
  const isUser = message.role === 'user';
  return (
    <div className={cn('flex w-full', isUser ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[85%] rounded-2xl px-3 py-2 text-xs leading-relaxed',
          isUser ? 'bg-brand-gradient text-white' : 'bg-muted text-foreground ring-1 ring-border',
        )}
      >
        {!isUser && (
          <span className="mb-1 flex items-center gap-1 text-[10px] font-semibold text-brand-1">
            <Sparkles className="size-3" />
            Assistant
          </span>
        )}
        <p className="break-words whitespace-pre-wrap">{message.content}</p>
        {streaming && (
          <span
            aria-hidden
            className="ml-0.5 inline-block size-1.5 animate-pulse rounded-full bg-current align-middle"
          />
        )}
      </div>
    </div>
  );
}

/**
 * The floating assistant in the top bar.
 *
 * It talks to the same API as the chat page, so both read and write the same
 * conversations.
 */
export function AssistantChat() {
  const queryClient = useQueryClient();

  const [conversationId, setConversationId] = useLocalStore<string | null>(STORE_KEY, null);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [liveText, setLiveText] = useState('');
  const [liveTool, setLiveTool] = useState<string | null>(null);

  const listRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const conversation = useConversation(open ? conversationId : null);
  const createConversation = useCreateConversation();
  const deleteConversation = useDeleteConversation();

  const messages = conversation.data?.messages ?? [];

  useEffect(() => () => abortRef.current?.abort(), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages.length, liveText, liveTool, open]);

  const upsertMessage = useCallback(
    (id: string, message: ChatMessage) => {
      queryClient.setQueryData(['chat', 'conversation', id], (old: unknown) => {
        const detail = old as { messages?: ChatMessage[] } | undefined;
        if (!detail?.messages) return old;
        const exists = detail.messages.some((item) => item.id === message.id);
        return {
          ...detail,
          messages: exists
            ? detail.messages.map((item) => (item.id === message.id ? message : item))
            : [...detail.messages, message],
        };
      });
    },
    [queryClient],
  );

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || streaming) return;

      setStreaming(true);
      setLiveText('');
      setLiveTool(null);
      setDraft('');

      let id = conversationId;
      if (!id) {
        const created = await createConversation.mutateAsync(undefined).catch(() => null);
        if (!created) {
          setStreaming(false);
          return;
        }
        id = created.id;
        setConversationId(created.id);
      }

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        await streamChatMessage(
          id,
          trimmed,
          {
            onUserMessage: (message) => upsertMessage(id, message),
            onDelta: (delta) => setLiveText((previous) => previous + delta),
            onTool: (name) => setLiveTool(name),
            onDone: (message) => {
              setLiveText('');
              setLiveTool(null);
              upsertMessage(id, message);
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
      } finally {
        setStreaming(false);
        abortRef.current = null;
      }
    },
    [conversationId, createConversation, queryClient, setConversationId, streaming, upsertMessage],
  );

  const clear = useCallback(async () => {
    if (conversationId) await deleteConversation.mutateAsync(conversationId).catch(() => null);
    setConversationId(null);
    setLiveText('');
    setLiveTool(null);
  }, [conversationId, deleteConversation, setConversationId]);

  const isEmpty = messages.length === 0 && !liveText;

  return (
    <>
      {open ? (
        <section
          aria-label="Platform assistant"
          // The panel floats above the bottom of the screen, clear of the table
          // pagination row, so "Next" is never hidden behind it.
          className="fixed right-4 bottom-36 z-50 flex h-[24rem] max-h-[calc(100dvh-14rem)] w-[calc(100vw-2rem)] max-w-96 flex-col overflow-hidden rounded-2xl border bg-card shadow-2xl sm:right-6 md:bottom-24"
        >
          <header className="flex items-center gap-2.5 border-b bg-linear-to-r from-brand-soft to-card px-3 py-2.5">
            <span className="bg-brand-gradient shadow-brand flex size-8 shrink-0 items-center justify-center rounded-lg text-white">
              <Bot className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">Platform assistant</p>
              <p className="text-[11px] text-muted-foreground">
                Reads your live tickets, runs, and workflows
              </p>
            </div>
            <button
              type="button"
              aria-label="Clear conversation"
              onClick={clear}
              className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Trash2 className="size-3.5" />
            </button>
            <button
              type="button"
              aria-label="Close assistant"
              onClick={() => setOpen(false)}
              className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </header>

          <div
            ref={listRef}
            role="log"
            aria-live="polite"
            aria-relevant="additions"
            className="flex-1 space-y-3 overflow-y-auto p-3"
          >
            {isEmpty && !streaming && (
              <div className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center">
                <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand-1">
                  <MessageSquare className="size-5" />
                </span>
                <p className="text-sm font-medium">Ask me anything about the platform</p>
                <p className="text-xs text-muted-foreground">
                  I look at your live workspace and answer with the real numbers.
                </p>
              </div>
            )}
            {messages.map((message) => (
              <Bubble key={message.id} message={message} />
            ))}
            {liveTool && (
              <p className="text-[11px] text-muted-foreground">{chatToolLabel(liveTool)}…</p>
            )}
            {liveText && (
              <Bubble
                message={{
                  id: 'streaming',
                  role: 'assistant',
                  content: liveText,
                  createdAt: new Date().toISOString(),
                }}
                streaming
              />
            )}
            {streaming && !liveText && (
              <div className="flex justify-start">
                <span className="rounded-2xl bg-muted px-3 py-2 ring-1 ring-border">
                  <TypingDots />
                </span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5 px-3 pt-1 pb-2">
            {starters.map((label) => (
              <StarterChip key={label} label={label} onSelect={() => send(label)} />
            ))}
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              send(draft);
            }}
            className="flex items-center gap-2 border-t p-2"
          >
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ask about tickets, runs, approvals…"
              aria-label="Message the assistant"
              className="h-9 min-w-0 flex-1 rounded-lg border border-input bg-background px-3 text-sm shadow-xs transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
            <button
              type="submit"
              aria-label="Send message"
              disabled={!draft.trim() || streaming}
              className="bg-brand-gradient shadow-brand flex size-9 shrink-0 items-center justify-center rounded-lg text-white transition-[filter,opacity] hover:brightness-105 disabled:opacity-50"
            >
              {streaming ? <Send className="size-4" /> : <ArrowUp className="size-4" />}
            </button>
          </form>
        </section>
      ) : (
        <button
          type="button"
          aria-label="Open platform assistant"
          aria-expanded={false}
          onClick={() => setOpen(true)}
          className="bg-brand-gradient shadow-brand fixed right-4 bottom-20 z-50 flex size-12 items-center justify-center rounded-full text-white transition-[filter,transform] hover:-translate-y-0.5 hover:brightness-105 sm:right-6 md:bottom-6"
        >
          <MessageSquare className="size-5" />
        </button>
      )}
    </>
  );
}
