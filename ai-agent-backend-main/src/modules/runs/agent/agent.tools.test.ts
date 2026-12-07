import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../utils/mailer', () => ({ sendMail: vi.fn() }));
vi.mock('../../../config/env', async (importOriginal) => {
  const mod = await importOriginal<typeof import('../../../config/env')>();
  return { ...mod, env: { ...mod.env, ACTIONS_EMAIL_TO: 'demo@test.dev', REFUND_MAX_AMOUNT: 5000 } };
});

import { sendMail } from '../../../utils/mailer';
import { Refund } from '../../refunds/refund.model';
import type { ProposedAction } from './agent.actions';
import { ActionError, executeApprovedTool } from './agent.tools';

const refund = (amount: number): ProposedAction => ({
  kind: 'refund',
  amount,
  currency: 'INR',
  reason: 'Damaged item',
});
const email: ProposedAction = { kind: 'email', subject: 'Your refund', body: 'It is on the way.' };

const ctx = (tool: string, proposal?: ProposedAction) => ({
  runNumber: 101,
  stepIndex: 1,
  ticketNumber: 1001,
  tool,
  proposal,
});

beforeEach(() => {
  vi.mocked(sendMail).mockReset();
});

describe('refund_api', () => {
  it('records a refund once, even if the step runs twice', async () => {
    const first = await executeApprovedTool(ctx('refund_api', refund(1299)));
    const second = await executeApprovedTool(ctx('refund_api', refund(1299)));

    expect(first).toContain('REF-001');
    expect(second).toContain('already recorded');
    expect(await Refund.countDocuments()).toBe(1);
  });

  it('refuses an amount above the limit', async () => {
    await expect(executeApprovedTool(ctx('refund_api', refund(6000)))).rejects.toBeInstanceOf(ActionError);
    expect(await Refund.countDocuments()).toBe(0);
  });

  it('refuses a proposal that does not match the tool', async () => {
    await expect(executeApprovedTool(ctx('refund_api', email))).rejects.toBeInstanceOf(ActionError);
  });

  it('refuses to run with no proposal', async () => {
    await expect(executeApprovedTool(ctx('refund_api'))).rejects.toBeInstanceOf(ActionError);
  });
});

describe('email_sender', () => {
  it('sends to the configured inbox, never to an address from the proposal', async () => {
    vi.mocked(sendMail).mockResolvedValue(true);

    const out = await executeApprovedTool(ctx('email_sender', email));

    expect(out).toContain('demo@test.dev');
    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({ to: 'demo@test.dev', subject: 'Your refund' }),
    );
  });

  it('reports a failure when the mail did not go out', async () => {
    vi.mocked(sendMail).mockResolvedValue(false);

    await expect(executeApprovedTool(ctx('email_sender', email))).rejects.toBeInstanceOf(ActionError);
  });
});

describe('other tools', () => {
  it('stay simulated', async () => {
    expect(await executeApprovedTool(ctx('crm_lookup'))).toContain('[Simulated]');
  });
});