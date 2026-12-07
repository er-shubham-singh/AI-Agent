'use client';

import { MessageSquarePlus, Trash2 } from 'lucide-react';

import { cn } from '@/lib/utils';
import type { ChatConversation } from '@/types/chat';

/** The list of chats on the left of the workspace. */
export function ChatConversations({
  conversations,
  activeId,
  onSelect,
  onNew,
  onDelete,
  disabled,
}: {
  conversations: ChatConversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border bg-card">
      <div className="border-b p-2.5">
        <button
          type="button"
          onClick={onNew}
          disabled={disabled}
          className="bg-brand-gradient shadow-brand flex h-8 w-full items-center justify-center gap-1.5 rounded-lg text-sm font-medium text-white transition-[filter,opacity] hover:brightness-105 disabled:opacity-50"
        >
          <MessageSquarePlus className="size-4" />
          New chat
        </button>
      </div>

      <ul className="flex-1 space-y-0.5 overflow-y-auto p-2">
        {conversations.length === 0 && (
          <li className="px-2 py-6 text-center text-xs text-muted-foreground">
            No chats yet. Ask a question to start one.
          </li>
        )}
        {conversations.map((conversation) => {
          const active = conversation.id === activeId;
          return (
            <li key={conversation.id} className="group relative">
              <button
                type="button"
                onClick={() => onSelect(conversation.id)}
                aria-current={active ? 'true' : undefined}
                className={cn(
                  'flex w-full items-center gap-2 rounded-lg py-2 pr-8 pl-2.5 text-left text-sm transition-colors',
                  active
                    ? 'bg-sidebar-accent font-medium text-sidebar-accent-foreground'
                    : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground',
                )}
              >
                <span className="flex-1 truncate">{conversation.title}</span>
              </button>
              <button
                type="button"
                aria-label={`Delete ${conversation.title}`}
                onClick={() => onDelete(conversation.id)}
                className="absolute top-1/2 right-1 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:bg-muted hover:text-destructive focus-visible:opacity-100"
              >
                <Trash2 className="size-3.5" />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
