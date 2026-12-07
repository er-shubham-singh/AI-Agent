// Read-only tools the assistant can call to look at the live app data.
import { z } from 'zod';

import { Extraction, extractionStatuses, formatExtractionId } from '../extractions/extraction.model';
import { Run, formatRunId, runStatuses } from '../runs/run.model';
import { Ticket, formatTicketId, ticketPriorities, ticketStatuses } from '../tickets/ticket.model';
import { Workflow, formatWorkflowId } from '../workflows/workflow.model';
import { logger } from '../../utils/logger';
import { escapeRegex } from '../../utils/search';

export interface ChatToolDefinition {
  type: 'function';
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
}

/** Nothing here may change anything. The assistant only ever reads. */
export const CHAT_TOOLS: ChatToolDefinition[] = [
  {
    type: 'function',
    function: {
      name: 'get_overview',
      description:
        'Counts of tickets, runs, workflows and extractions, broken down by status. Use this for questions about how much work is outstanding.',
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_tickets',
      description:
        'The customer support tickets, newest first. Filter by status or priority, or search the subject and customer name.',
      parameters: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: [...ticketStatuses] },
          priority: { type: 'string', enum: [...ticketPriorities] },
          search: { type: 'string', description: 'Matches the subject or the customer name.' },
          limit: { type: 'number', description: 'How many tickets to return, 20 at most.' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_ticket',
      description: 'One ticket in full, including its description and status.',
      parameters: {
        type: 'object',
        properties: { id: { type: 'string', description: 'The ticket id, for example TCK-1005.' } },
        required: ['id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_runs',
      description: 'The workflow runs, newest first. Filter by status.',
      parameters: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: [...runStatuses] },
          limit: { type: 'number', description: 'How many runs to return, 20 at most.' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_workflows',
      description: 'The agent workflows, with their status and the agents they chain together.',
      parameters: {
        type: 'object',
        properties: {
          limit: { type: 'number', description: 'How many workflows to return, 20 at most.' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_extractions',
      description: 'The document extraction jobs, newest first. Filter by status.',
      parameters: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: [...extractionStatuses] },
          limit: { type: 'number', description: 'How many jobs to return, 20 at most.' },
        },
      },
    },
  },
];

const limitSchema = z.coerce.number().int().min(1).max(20).default(10).catch(10);
const ticketIdSchema = z
  .string()
  .trim()
  .transform((raw) => /^TCK-?(\d+)$/i.exec(raw)?.[1] ?? raw.replace(/\D/g, ''))
  .refine((raw) => /^\d+$/.test(raw), 'That does not look like a ticket id');

/** Turns a tool call from the model into a JSON string the model can read. */
export async function runChatTool(name: string, rawArguments: string): Promise<string> {
  let args: unknown = {};
  try {
    args = rawArguments ? JSON.parse(rawArguments) : {};
  } catch {
    // A model can send malformed JSON. Treat it as "no arguments".
    args = {};
  }

  try {
    switch (name) {
      case 'get_overview':
        return JSON.stringify(await getOverview());
      case 'list_tickets':
        return JSON.stringify(await listTickets(args));
      case 'get_ticket':
        return JSON.stringify(await getTicket(args));
      case 'list_runs':
        return JSON.stringify(await listRuns(args));
      case 'list_workflows':
        return JSON.stringify(await listWorkflows(args));
      case 'list_extractions':
        return JSON.stringify(await listExtractions(args));
      default:
        return JSON.stringify({ error: `There is no tool called ${name}.` });
    }
  } catch (err) {
    // The model sees the message and can try something else.
    logger.warn({ tool: name, errorName: err instanceof Error ? err.name : 'Unknown' }, 'Chat tool failed');
    return JSON.stringify({ error: 'That lookup did not work. Try a different filter.' });
  }
}

async function getOverview() {
  const [tickets, runs, workflows, extractions] = await Promise.all([
    Ticket.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Run.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Workflow.countDocuments(),
    Extraction.countDocuments(),
  ]);

  const countBy = (rows: { _id: string; count: number }[]) =>
    Object.fromEntries(rows.map((row) => [row._id, row.count]));

  return {
    tickets: { total: tickets.reduce((sum, row) => sum + row.count, 0), byStatus: countBy(tickets) },
    runs: { total: runs.reduce((sum, row) => sum + row.count, 0), byStatus: countBy(runs) },
    workflows: { total: workflows },
    extractions: { total: extractions },
  };
}

async function listTickets(args: unknown) {
  const input = z
    .object({
      status: z.enum(ticketStatuses).optional(),
      priority: z.enum(ticketPriorities).optional(),
      search: z.string().trim().max(100).optional(),
      limit: limitSchema.optional(),
    })
    .safeParse(args);
  if (!input.success) return { error: 'Those filters are not valid.', tickets: [] };

  const { status, priority, search } = input.data;
  const limit = input.data.limit ?? 10;

  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ subject: pattern }, { customer: pattern }];
  }

  const tickets = await Ticket.find(filter).sort({ createdAt: -1 }).limit(limit).lean();

  return {
    count: tickets.length,
    tickets: tickets.map((t) => ({
      id: formatTicketId(t.number),
      subject: t.subject,
      customer: t.customer,
      status: t.status,
      priority: t.priority,
      assignedAgent: t.assignedAgent,
      createdAt: t.createdAt.toISOString(),
    })),
  };
}

async function getTicket(args: unknown) {
  const input = z.object({ id: ticketIdSchema }).safeParse(args);
  if (!input.success) return { error: 'Give a ticket id such as TCK-1005.', ticket: null };

  const ticket = await Ticket.findOne({ number: Number(input.data.id) }).lean();
  if (!ticket) return { error: `There is no ticket ${input.data.id}.`, ticket: null };

  return {
    ticket: {
      id: formatTicketId(ticket.number),
      subject: ticket.subject,
      description: ticket.description,
      customer: ticket.customer,
      status: ticket.status,
      priority: ticket.priority,
      assignedAgent: ticket.assignedAgent,
      createdAt: ticket.createdAt.toISOString(),
    },
  };
}

async function listRuns(args: unknown) {
  const input = z
    .object({ status: z.enum(runStatuses).optional(), limit: limitSchema.optional() })
    .safeParse(args);
  if (!input.success) return { error: 'Those filters are not valid.', runs: [] };

  const { status } = input.data;
  const filter = status ? { status } : {};

  const runs = await Run.find(filter).sort({ startedAt: -1 }).limit(input.data.limit ?? 10).lean();

  return {
    count: runs.length,
    runs: runs.map((r) => ({
      id: formatRunId(r.number),
      workflowName: r.workflowName,
      ticketId: r.ticketNumber ? `TCK-${r.ticketNumber}` : null,
      status: r.status,
      steps: r.steps.length,
      startedAt: r.startedAt.toISOString(),
      finishedAt: r.finishedAt?.toISOString() ?? null,
    })),
  };
}

async function listWorkflows(args: unknown) {
  const input = z.object({ limit: limitSchema.optional() }).safeParse(args);
  if (!input.success) return { error: 'Those filters are not valid.', workflows: [] };

  const workflows = await Workflow.find({})
    .sort({ updatedAt: -1 })
    .limit(input.data.limit ?? 10)
    .lean();

  return {
    count: workflows.length,
    workflows: workflows.map((w) => ({
      id: formatWorkflowId(w.number),
      name: w.name,
      description: w.description,
      type: w.type,
      status: w.status,
      agents: w.agents.map((a) => a.role),
    })),
  };
}

async function listExtractions(args: unknown) {
  const input = z
    .object({ status: z.enum(extractionStatuses).optional(), limit: limitSchema.optional() })
    .safeParse(args);
  if (!input.success) return { error: 'Those filters are not valid.', extractions: [] };

  const { status } = input.data;
  const filter = status ? { status } : {};

  const extractions = await Extraction.find(filter)
    .sort({ createdAt: -1 })
    .limit(input.data.limit ?? 10)
    .lean();

  return {
    count: extractions.length,
    extractions: extractions.map((e) => ({
      id: formatExtractionId(e.number),
      fileName: e.fileName,
      status: e.status,
      documentType: e.documentType ?? null,
      fieldsFound: e.fields.length,
      error: e.error ?? null,
      createdAt: e.createdAt.toISOString(),
    })),
  };
}
