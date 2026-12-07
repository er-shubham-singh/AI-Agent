// Builds a short, fresh snapshot of the live app data for the assistant.
import { Extraction, formatExtractionId } from '../extractions/extraction.model';
import { Run, formatRunId } from '../runs/run.model';
import { Ticket, formatTicketId } from '../tickets/ticket.model';
import { Workflow, formatWorkflowId } from '../workflows/workflow.model';

/** Questions that talk about the workspace get the detailed snapshot as well. */
const APP_QUESTION = new RegExp(
  [
    'ticket',
    'tickets',
    'run',
    'runs',
    'workflow',
    'workflows',
    'approval',
    'approve',
    'refund',
    'invoice',
    'extract',
    'extraction',
    'document',
    'agent',
    'agents',
    'status',
    'pending',
    'escalat',
    'failed',
    'error',
    'how many',
    'overview',
    'dashboard',
    'happen',
    'waiting',
  ].join('|'),
  'i',
);

const asLines = (rows: string[]) => (rows.length ? rows.join('\n') : '- none');

/**
 * A compact picture of the workspace, read fresh for every question.
 *
 * The counts are always included. The lists are only included when the
 * question is about the workspace, so a "hello" does not pay for the whole
 * ticket list.
 */
export async function buildAppContext(question: string): Promise<string> {
  const [ticketCounts, runCounts, workflowCount, extractionCount] = await Promise.all([
    Ticket.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Run.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Workflow.countDocuments(),
    Extraction.countDocuments(),
  ]);

  const countBy = (rows: { _id: string; count: number }[]) =>
    Object.fromEntries(rows.map((row) => [row._id, row.count]));
  const ticketsByStatus = countBy(ticketCounts);
  const runsByStatus = countBy(runCounts);

  const lines = [
    'LIVE WORKSPACE DATA (read fresh just now, read-only):',
    `- Tickets: ${ticketCounts.reduce((sum, row) => sum + row.count, 0)} total (${describeCounts(ticketsByStatus)})`,
    `- Runs: ${runCounts.reduce((sum, row) => sum + row.count, 0)} total (${describeCounts(runsByStatus)})`,
    `- Workflows: ${workflowCount}`,
    `- Extractions: ${extractionCount}`,
  ];

  if (!APP_QUESTION.test(question)) return lines.join('\n');

  const [tickets, runs, workflows, extractions] = await Promise.all([
    Ticket.find({}).sort({ createdAt: -1 }).limit(8).lean(),
    Run.find({}).sort({ startedAt: -1 }).limit(5).lean(),
    Workflow.find({}).sort({ updatedAt: -1 }).limit(5).lean(),
    Extraction.find({}).sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  lines.push(
    '',
    'Recent tickets:',
    asLines(
      tickets.map(
        (t) =>
          `- ${formatTicketId(t.number)} | ${t.subject} | ${t.customer} | ${t.status} | ${t.priority} | ${t.assignedAgent}`,
      ),
    ),
    '',
    'Recent runs:',
    asLines(
      runs.map(
        (r) =>
          `- ${formatRunId(r.number)} | ${r.workflowName} | ${r.status} | ${r.steps.length} steps${r.ticketNumber ? ` | TCK-${r.ticketNumber}` : ''}`,
      ),
    ),
    '',
    'Workflows:',
    asLines(
      workflows.map(
        (w) =>
          `- ${formatWorkflowId(w.number)} | ${w.name} | ${w.status} | agents: ${w.agents.map((a) => a.role).join(', ')}`,
      ),
    ),
    '',
    'Recent extractions:',
    asLines(
      extractions.map(
        (e) =>
          `- ${formatExtractionId(e.number)} | ${e.fileName} | ${e.status}${e.documentType ? ` | ${e.documentType}` : ''} | ${e.fields.length} fields`,
      ),
    ),
  );

  return lines.join('\n');
}

function describeCounts(counts: Record<string, number>) {
  const parts = Object.entries(counts).map(([status, count]) => `${status} ${count}`);
  return parts.length ? parts.join(', ') : 'none';
}
