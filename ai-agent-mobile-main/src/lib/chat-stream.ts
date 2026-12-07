import { fetch } from 'expo/fetch';

import { API_URL } from './config';
import { readToken } from './session';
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
 * `expo/fetch` is used instead of the global one, because only the Expo
 * version reads a response body as a stream on a phone. The API answers with
 * server-sent events: one JSON object per event, each separated by a blank
 * line.
 */
export async function streamChatMessage(
  conversationId: string,
  message: string,
  handlers: ChatStreamHandlers,
  signal?: AbortSignal,
): Promise<void> {
  const token = await readToken();

  const response = await fetch(`${API_URL}/chat/conversations/${conversationId}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
      'x-auth-mode': 'bearer',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ message }),
    signal,
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(body?.message ?? 'The assistant could not answer right now.');
  }

  if (!response.body) {
    throw new Error('This device cannot read the streamed answer.');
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
