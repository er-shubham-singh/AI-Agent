import { API_BASE } from './api-base';
import type { ChatConversation, ChatMessage, ChatStreamEvent } from '@/types/chat';

export interface ChatStreamHandlers {
  /** The message the server stored, sent as soon as the request is accepted. */
  onUserMessage?: (message: ChatMessage) => void;
  /** A piece of the answer, as the model writes it. */
  onDelta: (text: string) => void;
  /** The model is looking something up. */
  onTool?: (name: string) => void;
  /** The answer is finished and saved. */
  onDone?: (message: ChatMessage, conversation: ChatConversation) => void;
  /** Something went wrong while the answer was streaming. */
  onError?: (message: string) => void;
}

/**
 * Sends a message and reads the answer as it arrives.
 *
 * The API answers with server-sent events: one JSON object per event, each
 * separated by a blank line. The browser reads them with a stream reader, so
 * the text shows up while the model is still writing it.
 */
export async function streamChatMessage(
  conversationId: string,
  message: string,
  handlers: ChatStreamHandlers,
  signal?: AbortSignal,
): Promise<void> {
  const response = await fetch(`${API_BASE}/chat/conversations/${conversationId}/messages`, {
    method: 'POST',
    // The session lives in an httpOnly cookie, so it has to travel with the request.
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
    body: JSON.stringify({ message }),
    signal,
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(body?.message ?? 'The assistant could not answer right now.');
  }

  if (!response.body) {
    throw new Error('This browser cannot read the streamed answer.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // Events are separated by a blank line. The last piece may be incomplete.
      const parts = buffer.split('\n\n');
      buffer = parts.pop() ?? '';

      for (const part of parts) {
        const event = readEvent(part);
        if (event) handleEvent(event, handlers);
      }
    }
  } finally {
    reader.releaseLock();
  }
}

function readEvent(block: string): ChatStreamEvent | null {
  const line = block.split('\n').find((row) => row.startsWith('data:'));
  if (!line) return null;

  const raw = line.slice('data:'.length).trim();
  if (!raw) return null;

  try {
    return JSON.parse(raw) as ChatStreamEvent;
  } catch {
    // A broken event is skipped rather than breaking the whole answer.
    return null;
  }
}

function handleEvent(event: ChatStreamEvent, handlers: ChatStreamHandlers) {
  switch (event.type) {
    case 'user_message':
      handlers.onUserMessage?.(event.message);
      break;
    case 'delta':
      handlers.onDelta(event.text);
      break;
    case 'tool':
      handlers.onTool?.(event.name);
      break;
    case 'done':
      handlers.onDone?.(event.message, event.conversation);
      break;
    case 'error':
      handlers.onError?.(event.message);
      break;
  }
}
