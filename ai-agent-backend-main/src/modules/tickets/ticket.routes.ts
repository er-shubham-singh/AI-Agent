import { Router } from 'express';
import { authenticate, requirePermission } from '../../middleware/auth';
import {
  createTicket,
  getTicket,
  getTicketStats,
  listTickets,
  updateTicket,
} from './ticket.controller';

export const ticketsRouter = Router();

// Every role can read tickets. Writing needs the matching permission.
ticketsRouter.use(authenticate);
ticketsRouter.get('/', listTickets);
ticketsRouter.post('/', requirePermission('tickets:create'), createTicket);
ticketsRouter.get('/stats', getTicketStats); // must stay above '/:id'
ticketsRouter.get('/:id', getTicket);
ticketsRouter.patch('/:id', requirePermission('tickets:reassign'), updateTicket);