import type { RequestHandler } from 'express';
import { HttpError } from '../../utils/http-error';
import { pageMeta, parsePagination } from '../../utils/pagination';
import { createTicketSchema, listQuerySchema, updateTicketSchema } from './ticket.schemas';
import {
  Ticket,
  formatTicketId,
  nextTicketNumber,
  ticketPriorities,
  ticketStatuses,
  toPublicTicket,
} from './ticket.model';

// "TCK-1005" -> 1005. Anything else is simply "not found".
function parseTicketNumber(raw: string | string[]) {
  const value = Array.isArray(raw) ? raw[0] : raw;
  const match = /^TCK-(\d+)$/i.exec(value ?? '');
  if (!match) throw HttpError.notFound('Ticket not found');
  return Number(match[1]);
}

// Makes user text safe to put inside a regular expression.
const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

type SearchClause = { subject: RegExp } | { customer: RegExp } | { number: number };

export const listTickets: RequestHandler = async (req, res) => {
  const { createdAfter, ...exact } = listQuerySchema.parse(req.query);
  const { page, limit, skip } = parsePagination(req.query);

  // Optional search across subject, customer and the ticket id (for example "TCK-1001").
  const rawSearch = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';
  let or: SearchClause[] | undefined;
  if (rawSearch) {
    const pattern = new RegExp(escapeRegex(rawSearch), 'i');
    or = [{ subject: pattern }, { customer: pattern }];
    const idMatch = /^(?:TCK-?)?(\d+)$/i.exec(rawSearch);
    if (idMatch) or.push({ number: Number(idMatch[1]) });
  }

  const filter = {
    ...exact,
    ...(createdAfter ? { createdAt: { $gte: createdAfter } } : {}),
    ...(or ? { $or: or } : {}),
  };

  // Newest first. "number" is unique, so it keeps the pages stable.
  const [tickets, total] = await Promise.all([
    Ticket.find(filter).sort({ createdAt: -1, number: -1 }).skip(skip).limit(limit),
    Ticket.countDocuments(filter),
  ]);

  res.json({ items: tickets.map(toPublicTicket), ...pageMeta(total, page, limit) });
};

// Counts for the dashboard, calculated by the database so they cover every ticket.
// "open" means not resolved or closed, matching the dashboard's own definition.
export const getTicketStats: RequestHandler = async (_req, res) => {
  const finished: (typeof ticketStatuses)[number][] = ['resolved', 'closed'];

  const [statusRows, priorityRows, urgentOpen] = await Promise.all([
    Ticket.aggregate<{ _id: string; count: number }>([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Ticket.aggregate<{ _id: string; count: number }>([
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]),
    Ticket.countDocuments({ status: { $nin: finished }, priority: 'urgent' }),
  ]);

  const statusCount = new Map(statusRows.map((r) => [r._id, r.count] as const));
  const priorityCount = new Map(priorityRows.map((r) => [r._id, r.count] as const));

  // Every known value is listed, even at 0, in a fixed order.
  const byStatus = ticketStatuses.map((status) => ({ status, count: statusCount.get(status) ?? 0 }));
  const byPriority = ticketPriorities.map((priority) => ({
    priority,
    count: priorityCount.get(priority) ?? 0,
  }));

  const total = byStatus.reduce((sum, item) => sum + item.count, 0);
  const resolved = statusCount.get('resolved') ?? 0;
  const closed = statusCount.get('closed') ?? 0;

  res.json({ total, open: total - resolved - closed, resolved, urgentOpen, byStatus, byPriority });
};

// POST /tickets: the server decides the id, the status and the first owner.
export const createTicket: RequestHandler = async (req, res) => {
  const data = createTicketSchema.parse(req.body);

  const ticket = await Ticket.create({
    ...data,
    number: await nextTicketNumber(),
    status: 'open',
    assignedAgent: 'Triage Agent',
  });

  req.log.info({ ticket: formatTicketId(ticket.number), by: req.user?.id }, 'Ticket created');
  res.status(201).json(toPublicTicket(ticket));
};

export const getTicket: RequestHandler = async (req, res) => {
  const ticket = await Ticket.findOne({ number: parseTicketNumber(req.params.id) });
  if (!ticket) throw HttpError.notFound('Ticket not found');
  res.json(toPublicTicket(ticket));
};

export const updateTicket: RequestHandler = async (req, res) => {
  const update = updateTicketSchema.parse(req.body);
  const ticket = await Ticket.findOneAndUpdate(
    { number: parseTicketNumber(req.params.id) },
    update,
    { returnDocument: 'after', runValidators: true },
  );
  if (!ticket) throw HttpError.notFound('Ticket not found');
  res.json(toPublicTicket(ticket));
};