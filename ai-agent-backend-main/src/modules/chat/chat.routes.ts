import { Router } from 'express';

import { authenticate } from '../../middleware/auth';
import { chatLimiter } from '../../middleware/rate-limit';
import {
  createConversation,
  deleteConversation,
  getConversation,
  listConversations,
  renameConversation,
  sendMessage,
} from './chat.controller';

export const chatRouter = Router();

// Every chat route needs a session. The chats themselves are private to their owner.
chatRouter.use(authenticate);

chatRouter.get('/conversations', listConversations);
chatRouter.post('/conversations', createConversation);
chatRouter.get('/conversations/:id', getConversation);
chatRouter.patch('/conversations/:id', renameConversation);
chatRouter.delete('/conversations/:id', deleteConversation);
chatRouter.post('/conversations/:id/messages', chatLimiter, sendMessage);
