import { cn } from '@/lib/utils';

// Rendered as a plain span on purpose: putting these colours on
// <Badge variant="secondary"> loses to the variant's own bg-/text- utilities,
// which made every status look identical.
const styles = {
  neutral: 'bg-muted text-muted-foreground',
  info: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  success: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300',
  warning: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
  danger: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
} as const;

type Tone = keyof typeof styles;

// The same tones, for plain text that has to match a badge.
const textStyles: Record<Tone, string> = {
  neutral: 'text-muted-foreground',
  info: 'text-blue-700 dark:text-blue-300',
  success: 'text-green-700 dark:text-green-300',
  warning: 'text-amber-700 dark:text-amber-300',
  danger: 'text-red-700 dark:text-red-300',
};

// One place that decides which status gets which colour.
const statusTone: Record<string, Tone> = {
  // tickets
  open: 'info',
  pending: 'warning',
  escalated: 'danger',
  resolved: 'success',
  closed: 'neutral',
  // runs & steps
  running: 'info',
  waiting_approval: 'warning',
  completed: 'success',
  failed: 'danger',
  cancelled: 'neutral',
  // workflows
  draft: 'neutral',
  active: 'success',
  paused: 'warning',
  // extractions
  queued: 'warning',
  processing: 'info',
  // role requests
  approved: 'success',
  rejected: 'danger',
};

export function StatusBadge({ status }: { status: string }) {
  const tone = statusTone[status.toLowerCase()] ?? 'neutral';
  const label = status.replace(/_/g, ' ');
  return (
    <span
      className={cn(
        'inline-flex h-5 w-fit shrink-0 items-center gap-1.5 overflow-hidden rounded-full border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap capitalize',
        styles[tone],
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current opacity-70" />
      {label}
    </span>
  );
}

/**
 * The colour a status should have when it is written as plain text, so a
 * status reads the same everywhere it appears.
 */
export function statusTextClass(status: string) {
  return textStyles[statusTone[status.toLowerCase()] ?? 'neutral'];
}
