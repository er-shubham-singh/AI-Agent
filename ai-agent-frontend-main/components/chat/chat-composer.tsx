'use client';

import { useState } from 'react';
import { ArrowUp, Square } from 'lucide-react';

import { Textarea } from '@/components/ui/textarea';

/** The box at the bottom of the thread where the question is typed. */
export function ChatComposer({
  onSend,
  onStop,
  busy,
  placeholder = 'Ask about your tickets, runs, and workflows…',
  disabled,
}: {
  onSend: (text: string) => void;
  /** Called when the stop button is pressed while an answer is streaming. */
  onStop?: () => void;
  busy?: boolean;
  placeholder?: string;
  disabled?: boolean;
}) {
  const [value, setValue] = useState('');

  const send = () => {
    const trimmed = value.trim();
    if (!trimmed || busy || disabled) return;
    setValue('');
    onSend(trimmed);
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
      className="flex items-end gap-2 border-t bg-card p-3"
    >
      <Textarea
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          // Enter sends, Shift+Enter starts a new line.
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            send();
          }
        }}
        rows={1}
        placeholder={placeholder}
        aria-label="Message the assistant"
        disabled={disabled}
        className="max-h-40 min-h-10 resize-none py-2"
      />
      {busy && onStop ? (
        <button
          type="button"
          onClick={onStop}
          aria-label="Stop the answer"
          className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-background text-foreground transition-colors hover:bg-muted"
        >
          <Square className="size-3.5 fill-current" />
        </button>
      ) : (
        <button
          type="submit"
          aria-label="Send message"
          disabled={!value.trim() || busy || disabled}
          className="bg-brand-gradient shadow-brand flex size-9 shrink-0 items-center justify-center rounded-lg text-white transition-[filter,opacity] hover:brightness-105 disabled:opacity-50"
        >
          <ArrowUp className="size-4" />
        </button>
      )}
    </form>
  );
}
