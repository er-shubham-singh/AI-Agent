import type { RequestHandler } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { HttpError } from '../../utils/http-error';
import { pageMeta, parsePagination } from '../../utils/pagination';
import { param } from '../../utils/params';
import { escapeRegex, parseSearch } from '../../utils/search';
import { Ticket } from '../tickets/ticket.model';
import { Workflow } from '../workflows/workflow.model';
import { parseWorkflowNumber } from '../workflows/workflow.controller';
import { Run, formatRunId, toPublicRun } from './run.model';
import { decisionSchema } from './run.schemas';
import { createRun, decideRun } from './run.service';

const startRunSchema = z.object({
  ticketId: z
    .string()
    .regex(/^TCK-\d+$/i)
    .optional(),
});

const runStatuses = ['running', 'waiting_approval', 'completed', 'failed'] as const;
const listRunsQuerySchema = z.object({
  status: z.enum(runStatuses).optional(),
});

function parseRunNumber(raw: string) {
  const match = /^RUN-(\d+)$/i.exec(raw);
  if (!match) throw HttpError.notFound('Run not found');
  return Number(match[1]);
}

// POST /workflows/:id/run   body (optional): { "ticketId": "TCK-1001" }
export const startRun: RequestHandler = async (req, res) => {
  if (!req.user) throw HttpError.unauthorized();
  const { ticketId } = startRunSchema.parse(req.body ?? {});

  const workflow = await Workflow.findOne({ number: parseWorkflowNumber(param(req, 'id')) });
  if (!workflow) throw HttpError.notFound('Workflow not found');
  if (workflow.status !== 'active') throw HttpError.badRequest('Only active workflows can be run');

  // Only dispatch workflows work on a ticket. Extraction workflows stay simulated for now.
  let ticketNumber: number | undefined;
  if (workflow.type === 'dispatch') {
    const ticket = ticketId
      ? await Ticket.findOne({ number: Number(ticketId.slice(4)) })
      : await Ticket.findOne({ status: 'open' }).sort({ createdAt: -1 }); // stopgap until the UI has a picker
    if (!ticket) {
      throw HttpError.notFound(ticketId ? 'Ticket not found' : 'There is no open ticket to work on');
    }
    ticketNumber = ticket.number;
  }

  const run = await createRun(workflow, req.user.id, ticketNumber);
  res.status(201).json({ runId: formatRunId(run.number) });
};

// GET /runs?page=1&limit=20&status=waiting_approval&search=triage
export const listRuns: RequestHandler = async (req, res) => {
  const { status } = listRunsQuerySchema.parse(req.query);
  const { page, limit, skip } = parsePagination(req.query);

  // Optional search by workflow name or run id (for example "RUN-105").
  const rawSearch = parseSearch(req.query);
  let or: ({ workflowName: RegExp } | { number: number })[] | undefined;
  if (rawSearch) {
    or = [{ workflowName: new RegExp(escapeRegex(rawSearch), 'i') }];
    const idMatch = /^(?:RUN-?)?(\d+)$/i.exec(rawSearch);
    if (idMatch) or.push({ number: Number(idMatch[1]) });
  }

  const filter = {
    ...(status ? { status } : {}),
    ...(or ? { $or: or } : {}),
  };

  // Newest first. "number" is unique, so it keeps the pages stable.
  const [runs, total] = await Promise.all([
    Run.find(filter).sort({ startedAt: -1, number: -1 }).skip(skip).limit(limit),
    Run.countDocuments(filter),
  ]);

  res.json({ items: runs.map(toPublicRun), ...pageMeta(total, page, limit) });
};

export const getRun: RequestHandler = async (req, res) => {
  const run = await Run.findOne({ number: parseRunNumber(param(req, 'id')) });
  if (!run) throw HttpError.notFound('Run not found');
  res.json(toPublicRun(run));
};

export const decide: RequestHandler = async (req, res) => {
  const { decision } = decisionSchema.parse(req.body);
  const run = await Run.findOne({ number: parseRunNumber(param(req, 'id')) });
  if (!run) throw HttpError.notFound('Run not found');

  try {
    await decideRun(run, decision);
  } catch (err) {
    // The executor or another reviewer changed this run a moment ago.
    if (err instanceof mongoose.Error.VersionError) {
      throw HttpError.conflict('This run was just updated. Refresh and try again.');
    }
    throw err;
  }
  res.json(toPublicRun(run));
};