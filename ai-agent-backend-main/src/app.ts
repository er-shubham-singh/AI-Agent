// builds the Express app
import * as Sentry from '@sentry/node';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';

import { env, isProd } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/error-handler';
import { requestLogger } from './middleware/request-logger';
import { authRouter } from './modules/auth/auth.routes';
import { chatRouter } from './modules/chat/chat.routes';
import { contactRouter } from './modules/contact/contact.routes';
import { extractionsRouter } from './modules/extractions/extraction.routes';
import { runsRouter } from './modules/runs/run.routes';
import { ticketsRouter } from './modules/tickets/ticket.routes';
import { roleRequestsRouter } from './modules/users/role-request.routes';
import { usersRouter } from './modules/users/users.routes';
import { workflowsRouter } from './modules/workflows/workflow.routes';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  // Needed when deployed behind a proxy (Render, Railway, etc.) so secure cookies and IPs work.
  if (isProd || Boolean(process.env.RENDER)) app.set('trust proxy', 1);

  // Logs every request with an id (the health check is skipped inside the logger).
  app.use(requestLogger);

  // The default "same-origin" policy blocks the mobile app (and any WebView)
  // from loading a downloaded file. The API checks the session on every route,
  // so the resource itself is not public.
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  // CLIENT_ORIGIN can hold a comma-separated list, so a laptop, a phone and a
  // deployed URL can all be allowed at once.
  const allowedOrigins = env.CLIENT_ORIGIN.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  app.use(
    cors({
      // In production only the listed origins are allowed. In development any
      // origin is allowed, so a phone or another device on the same network can
      // reach the API while you are testing.
      origin: isProd ? allowedOrigins : true,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  const api = express.Router();

  // Returns 503 when the database is not connected, so an uptime monitor
  // can tell the difference between "running" and "working".
  api.get('/health', (_req, res) => {
    const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
    const connected = mongoose.connection.readyState === 1;
    res.status(connected ? 200 : 503).json({
      status: connected ? 'ok' : 'degraded',
      database: states[mongoose.connection.readyState] ?? 'unknown',
      uptimeSeconds: Math.round(process.uptime()),
    });
  });

  // Feature routers get mounted here as we build them:
  api.use('/auth', authRouter);
  api.use('/users', usersRouter);
  api.use('/role-requests', roleRequestsRouter);
  api.use('/tickets', ticketsRouter);
  api.use('/workflows', workflowsRouter);
  api.use('/runs', runsRouter);
  api.use('/extractions', extractionsRouter);
  api.use('/chat', chatRouter);
  api.use('/contact', contactRouter);

  app.use('/api', api);
  app.use(notFoundHandler);

  // Sends unexpected (5xx) errors to Sentry. Must come after the routes and
  // before our own error handler. It does nothing if SENTRY_DSN is not set.
  Sentry.setupExpressErrorHandler(app);

  app.use(errorHandler);

  return app;
}