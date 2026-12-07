import { beforeEach, describe, expect, it, vi } from 'vitest';

// The agent runner is replaced, so the real model is never called.
vi.mock('./agent/agent.runner', async (importOriginal) => {
  const mod = await importOriginal<any>();
  return {
    ...mod,
    agentsEnabled: true,
    runAgent: vi.fn(),
  };
});

import { api, createTicket, createUser, createWorkflow } from '../../test/helpers';
import { Run } from './run.model';
import { advanceRun } from './run.service';
import { runAgent } from './agent/agent.runner';

const runAgentMock = vi.mocked(runAgent);

async function startRun(cookie: string, workflowNumber: number) {
  const res = await api()
    .post(`/api/workflows/WF-${String(workflowNumber).padStart(3, '0')}/run`)
    .set('Cookie', cookie)
    .send({});
  return res.body.runId as string;
}

/** Reads the run back from the database, so the stored steps can be checked. */
async function loadRun(runId: string) {
  return Run.findOne({ number: Number(runId.replace('RUN-', '')) });
}

/** A time far enough ahead that the next step is due. Each call moves further ahead. */
let clock = Date.now() + 60_000;
const later = () => new Date((clock += 60_000));

describe('a risky step that proposes no action', () => {
  beforeEach(() => {
    runAgentMock.mockReset();
  });

  it('does not stop the run and does not wait for an approval', async () => {
    const { cookie } = await createUser('agent');
    const wf = await createWorkflow(); // the billing step uses refund_api
    await createTicket();

    // The agent worked out that no refund is warranted, so it proposed nothing.
    runAgentMock.mockResolvedValue({
      result: 'No refund is needed for this ticket.',
      reasoning: 'The issue is a delivery address, not a payment.',
    });

    const runId = await startRun(cookie, wf.number);
    const run = await loadRun(runId);

    // Step one is the triage agent, step two is the risky billing step.
    await advanceRun(run!, later());
    await advanceRun(run!, later());

    const after = await loadRun(runId);
    expect(after!.status).not.toBe('waiting_approval');
    expect(after!.steps[1].status).toBe('completed');
    expect(after!.steps[1].output).toContain('no approval was needed');
  });

  it('still asks for approval when the agent does propose an action', async () => {
    const { cookie } = await createUser('agent');
    const wf = await createWorkflow();
    await createTicket();

    runAgentMock.mockResolvedValue({
      result: 'A refund is due.',
      reasoning: 'The customer paid.',
      proposedAction: 'Refund 1299 INR.',
      action: { kind: 'refund', amount: 1299, currency: 'INR', reason: 'Cancelled booking' },
    });

    const runId = await startRun(cookie, wf.number);
    const run = await loadRun(runId);

    await advanceRun(run!, later()); // triage finishes
    await advanceRun(run!, later()); // the billing step proposes a refund

    const after = await loadRun(runId);
    expect(after!.status).toBe('waiting_approval');
    expect(after!.steps[1].status).toBe('waiting_approval');
    expect(after!.steps[1].requiresApproval).toBe(true);
  });
});
