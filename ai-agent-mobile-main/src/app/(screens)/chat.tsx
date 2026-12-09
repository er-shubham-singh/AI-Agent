import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { History, MessageSquarePlus, Sparkles, Trash2 } from 'lucide-react-native';

import { ChatBubble, TypingBubble } from '@/components/chat/ChatBubble';
import { ChatComposer } from '@/components/chat/ChatComposer';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { EmptyState } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import {
  useConversation,
  useConversations,
  useCreateConversation,
  useDeleteConversation,
} from '@/hooks/useChat';
import { streamChatMessage } from '@/lib/chat-stream';
import { getErrorMessage } from '@/lib/errors';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';
import { chatToolLabel, type ChatMessage } from '@/types/chat';

const starters = [
  'Which tickets are open right now?',
  'Which runs are waiting for approval?',
  'How many extractions failed?',
];

type Row =
  | { kind: 'message'; key: string; message: ChatMessage }
  | { kind: 'typing'; key: string; status?: string }
  | { kind: 'tool'; key: string; name: string }
  | { kind: 'live'; key: string };

export default function ChatScreen() {
  const { colors } = useTheme();
  const toast = useToast();
  const queryClient = useQueryClient();

  const conversations = useConversations();
  const createConversation = useCreateConversation();
  const deleteConversation = useDeleteConversation();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [streaming, setStreaming] = useState(false);
  const [liveText, setLiveText] = useState('');
  const [liveTool, setLiveTool] = useState<string | null>(null);
  const [pendingUser, setPendingUser] = useState<ChatMessage | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const listRef = useRef<FlatList<Row> | null>(null);

  const scrollToBottom = useCallback((animated = true) => {
    requestAnimationFrame(() => {
      listRef.current?.scrollToEnd({ animated });
    });
  }, []);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const sub = Keyboard.addListener(showEvent, () => scrollToBottom(true));
    return () => sub.remove();
  }, [scrollToBottom]);

  const list = conversations.data ?? [];
  // Without a choice the most recent chat is open.
  const activeId = selectedId ?? list[0]?.id ?? null;
  const conversation = useConversation(activeId);

  const upsertMessage = useCallback(
    (conversationId: string, message: ChatMessage) => {
      queryClient.setQueryData<{ messages?: ChatMessage[] }>(
        ['chat', 'conversation', conversationId],
        (old) => {
          if (!old?.messages) return old;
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

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || streaming) return;

      setStreaming(true);
      setLiveText('');
      setLiveTool(null);
      setPendingUser({
        id: `pending-${Date.now()}`,
        role: 'user',
        content: trimmed,
        createdAt: new Date().toISOString(),
      });

      let id = activeId;
      if (!id) {
        const created = await createConversation.mutateAsync(undefined).catch(() => null);
        if (!created) {
          setStreaming(false);
          setPendingUser(null);
          return;
        }
        id = created.id;
        setSelectedId(created.id);
      }

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        await streamChatMessage(
          id,
          trimmed,
          {
            onUserMessage: (message) => {
              setPendingUser(null);
              upsertMessage(id, message);
            },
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
        setPendingUser(null);
      } finally {
        setStreaming(false);
        abortRef.current = null;
      }
    },
    [activeId, createConversation, queryClient, streaming, toast, upsertMessage],
  );

  const startNew = useCallback(async () => {
    const created = await createConversation.mutateAsync(undefined).catch(() => null);
    if (created) {
      setSelectedId(created.id);
      setHistoryOpen(false);
    }
  }, [createConversation]);

  const remove = useCallback(
    async (id: string) => {
      await deleteConversation.mutateAsync(id).catch(() => null);
      if (id === activeId) setSelectedId(null);
    },
    [activeId, deleteConversation],
  );

  const rows = useMemo<Row[]>(() => {
    const items: Row[] = (conversation.data?.messages ?? []).map((message) => ({
      kind: 'message',
      key: message.id,
      message,
    }));
    if (pendingUser) items.push({ kind: 'message', key: pendingUser.id, message: pendingUser });
    if (streaming && !liveText) {
      items.push({
        kind: 'typing',
        key: 'typing',
        status: liveTool ? chatToolLabel(liveTool) : undefined,
      });
    } else {
      if (liveTool) items.push({ kind: 'tool', key: 'tool', name: liveTool });
      if (liveText) items.push({ kind: 'live', key: 'live' });
    }
    return items;
  }, [conversation.data, pendingUser, streaming, liveTool, liveText]);

  const isEmpty = rows.length === 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="AI assistant"
        subtitle="Reads your live tickets, runs, and workflows"
        back
        actions={
          <>
            <Pressable
              onPress={() => setHistoryOpen(true)}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Chat history"
              style={[styles.headerButton, { backgroundColor: colors.muted }]}
            >
              <History size={17} color={colors.foreground} />
            </Pressable>
            <Pressable
              onPress={startNew}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="New chat"
              style={[styles.headerButton, { backgroundColor: colors.muted }]}
            >
              <MessageSquarePlus size={17} color={colors.foreground} />
            </Pressable>
          </>
        }
      />

      <KeyboardAvoidingView
        style={styles.body}
        behavior="padding"
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 8}
      >
        <FlatList
          ref={listRef}
          data={rows}
          keyExtractor={(row) => row.key}
          contentContainerStyle={[styles.list, isEmpty && styles.listEmpty]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          onContentSizeChange={() => {
            if (rows.length > 0) scrollToBottom(true);
          }}
          ListEmptyComponent={
            <EmptyState
              icon={<Sparkles size={22} color={colors.brand1} />}
              title="Ask about your workspace"
              description="I look at your live tickets, agent runs, workflows, and extractions, then answer with the real numbers."
            />
          }
          renderItem={({ item }) => {
            if (item.kind === 'typing') {
              return <TypingBubble status={item.status} />;
            }
            if (item.kind === 'tool') {
              return (
                <Text style={[styles.tool, { color: colors.mutedForeground }]}>
                  {chatToolLabel(item.name)}…
                </Text>
              );
            }
            if (item.kind === 'live') {
              return (
                <ChatBubble
                  streaming
                  message={{
                    id: 'streaming',
                    role: 'assistant',
                    content: liveText,
                    createdAt: new Date().toISOString(),
                  }}
                />
              );
            }
            return <ChatBubble message={item.message} />;
          }}
        />

        {isEmpty ? (
          <View style={styles.starters}>
            {starters.map((label) => (
              <Pressable
                key={label}
                onPress={() => send(label)}
                accessibilityRole="button"
                style={[styles.starter, { borderColor: colors.border, backgroundColor: colors.card }]}
              >
                <Text style={[styles.starterText, { color: colors.mutedForeground }]}>{label}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        <ChatComposer
          onSend={send}
          onStop={() => abortRef.current?.abort()}
          busy={streaming}
          onFocusInput={() => scrollToBottom(true)}
        />
      </KeyboardAvoidingView>

      <Modal
        visible={historyOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setHistoryOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setHistoryOpen(false)}>
          <Pressable
            style={[styles.sheet, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => {}}
          >
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: colors.foreground }]}>Your chats</Text>
              <Pressable
                onPress={startNew}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="New chat"
              >
                <MessageSquarePlus size={20} color={colors.brand1} />
              </Pressable>
            </View>

            <FlatList
              data={list}
              keyExtractor={(item) => item.id}
              ListEmptyComponent={
                <Text style={[styles.sheetEmpty, { color: colors.mutedForeground }]}>
                  No chats yet. Ask a question to start one.
                </Text>
              }
              renderItem={({ item }) => (
                <View style={styles.sheetRow}>
                  <Pressable
                    style={styles.sheetRowMain}
                    onPress={() => {
                      setSelectedId(item.id);
                      setHistoryOpen(false);
                    }}
                    accessibilityRole="button"
                  >
                    <Text
                      style={[
                        styles.sheetRowTitle,
                        { color: item.id === activeId ? colors.brand1 : colors.foreground },
                      ]}
                      numberOfLines={1}
                    >
                      {item.title}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => remove(item.id)}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel={`Delete ${item.title}`}
                  >
                    <Trash2 size={16} color={colors.mutedForeground} />
                  </Pressable>
                </View>
              )}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  body: { flex: 1 },
  headerButton: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: { padding: spacing.lg, gap: spacing.md },
  listEmpty: { flexGrow: 1, justifyContent: 'center' },
  tool: { fontSize: 12, fontStyle: 'italic' },
  starters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  starter: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  starterText: { fontSize: 12 },
  backdrop: { flex: 1, backgroundColor: '#00000066', justifyContent: 'flex-end' },
  sheet: {
    maxHeight: '70%',
    borderTopLeftRadius: radius['2xl'],
    borderTopRightRadius: radius['2xl'],
    borderWidth: StyleSheet.hairlineWidth,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  sheetTitle: { fontSize: 17, fontWeight: '700' },
  sheetEmpty: { fontSize: 13, textAlign: 'center', padding: spacing.lg },
  sheetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  sheetRowMain: { flex: 1 },
  sheetRowTitle: { fontSize: 15 },
});
