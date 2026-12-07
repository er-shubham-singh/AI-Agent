'use client';

import { Sparkles } from 'lucide-react';

import { cn } from '@/lib/utils';
import type { ChatMessage } from '@/types/chat';

/** One message in the thread. */
export function ChatBubble({
  message,
  streaming,
}: {
  message: ChatMessage;
  /** True while the answer is still being written. */
  streaming?: boolean;
}) {
  const isUser = message.role === 'user';

  return (
    <div className={cn('flex w-full', isUser ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed',
          isUser
            ? 'bg-brand-gradient text-white'
            : 'bg-muted text-foreground ring-1 ring-border',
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
