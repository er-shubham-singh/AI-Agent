import { env } from '../../../config/env';
import { sendMail } from '../../../utils/mailer';
import { Refund, formatRefundId, nextRefundNumber } from '../../refunds/refund.model';
import { toolMatchesAction, type ProposedAction } from './agent.actions';

/** An error whose message is safe to show to the reviewer. */
export class ActionError extends Error {}

export interface ToolContext {
  runNumber: number;
  stepIndex: number;
  ticketNumber?: number;
  tool?: string;
  proposal?: ProposedAction;
}

const isDuplicateKey = (err: unknown) => (err as { code?: number })?.code === 11000;

async function recordRefund(ctx: ToolContext, a: Extract<ProposedAction, { kind: 'refund' }>) {
  if (a.amount > env.REFUND_MAX_AMOUNT) {
    throw new ActionError(
      `The refund of ${a.currency} ${a.amount.toFixed(2)} is above the limit of ${env.REFUND_MAX_AMOUNT}, so it was not recorded.`,
    );
  }

  const key = `run-${ctx.runNumber}-step-${ctx.stepIndex}`;
  const already = await Refund.findOne({ key });
  if (already) {
    return `Refund ${formatRefundId(already.number)} was already recorded for this step. Nothing new was created.`;
  }

  try {
    const refund = await Refund.create({
      number: await nextRefundNumber(),
      key,
      runNumber: ctx.runNumber,
      stepIndex: ctx.stepIndex,
      ticketNumber: ctx.ticketNumber,
      amount: a.amount,
      currency: a.currency,
      reason: a.reason,
    });
    return `Refund ${formatRefundId(refund.number)} recorded in the test ledger: ${a.currency} ${a.amount.toFixed(2)}. No real money was moved.`;
  } catch (err) {
    // Two workers raced for the same step. The other one won, which is fine.
    if (isDuplicateKey(err)) return 'This refund was already recorded for this step.';
    throw err;
  }
}

async function sendApprovedEmail(ctx: ToolContext, a: Extract<ProposedAction, { kind: 'email' }>) {
  const to = env.ACTIONS_EMAIL_TO ?? env.CONTACT_TO_EMAIL ?? env.MAIL_USER;
  if (!to) throw new ActionError('No inbox is set up for approved emails (ACTIONS_EMAIL_TO).');

  const text = `${a.body}\n\n--\nSent by the AI Agent Platform after human approval (RUN-${ctx.runNumber}).`;
  const sent = await sendMail({ to, subject: a.subject, text });
  if (!sent) {
    throw new ActionError('The email could not be sent. Mail may not be configured on the server.');
  }
  return `Email sent to ${to}. Subject: ${a.subject}`;
}

/** Runs after a human approves a risky step. Throws ActionError with a message the reviewer can read. */
export async function executeApprovedTool(ctx: ToolContext): Promise<string> {
  switch (ctx.tool) {
    case 'refund_api':
    case 'email_sender': {
      if (!ctx.proposal) {
        throw new ActionError('This step has no structured proposal to run. Please start a new run.');
      }
      if (!toolMatchesAction(ctx.tool, ctx.proposal)) {
        throw new ActionError('The approved proposal does not match this step\'s tool, so nothing was run.');
      }
      return ctx.proposal.kind === 'refund'
        ? recordRefund(ctx, ctx.proposal)
        : sendApprovedEmail(ctx, ctx.proposal);
    }
    default:
      return `[Simulated] ${ctx.tool ?? 'Action'} executed after approval.`;
  }
}