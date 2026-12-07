import { z } from 'zod';
import { ticketAgents, ticketPriorities, ticketStatuses } from './ticket.model';

export const listQuerySchema = z.object({
  status: z.enum(ticketStatuses).optional(),
  priority: z.enum(ticketPriorities).optional(),
  assignedAgent: z.enum(ticketAgents).optional(),
  createdAfter: z.coerce.date().optional(),
});

// The client may only send these four fields. Anything else (status, agent, number) is ignored.
export const createTicketSchema = z.object({
  subject: z
    .string()
    .trim()
    .min(3, 'Enter a subject of at least 3 characters')
    .max(120, 'Keep the subject under 120 characters'),
  customer: z
    .string()
    .trim()
    .min(2, 'Enter the customer name')
    .max(120, 'Keep the customer name under 120 characters'),
  description: z
    .string()
    .trim()
    .min(10, 'Describe the problem in at least 10 characters')
    .max(2000, 'Keep the description under 2000 characters'),
  priority: z.enum(ticketPriorities).default('medium'),
});

export const updateTicketSchema = z
  .object({
    assignedAgent: z.enum(ticketAgents).optional(),
    status: z.enum(ticketStatuses).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'Nothing to update' });