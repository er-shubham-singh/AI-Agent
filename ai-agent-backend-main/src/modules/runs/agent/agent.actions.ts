
import { z } from 'zod';

/** Tools whose steps need a structured proposal and a human decision. */
export const ACTION_TOOLS: readonly string[] = ['refund_api', 'email_sender'];

export const actionSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('refund'),
    amount: z.coerce
      .number()
      .positive()
      .transform((n) => Math.round(n * 100) / 100),
    currency: z.string().trim().toUpperCase().length(3).default('INR'),
    reason: z.string().trim().min(1).max(300),
  }),
  z.object({
    kind: z.literal('email'),
    subject: z.string().trim().min(1).max(150),
    body: z.string().trim().min(1).max(2000),
  }),
]);

export type ProposedAction = z.infer<typeof actionSchema>;

/** Plain-words version of a proposal, shown to the reviewer. */
export function describeAction(a: ProposedAction) {
  if (a.kind === 'refund') return `Refund ${a.currency} ${a.amount.toFixed(2)}. Reason: ${a.reason}`;
  return `Send an email. Subject: ${a.subject}\n${a.body}`;
}

export const toolMatchesAction = (tool: string | undefined, a: ProposedAction) =>
  (tool === 'refund_api' && a.kind === 'refund') || (tool === 'email_sender' && a.kind === 'email');