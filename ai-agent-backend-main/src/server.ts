// Must stay the first import: it starts Sentry before anything else loads.
import './instrument';

import * as Sentry from '@sentry/node';

import { createApp } from './app';
import { connectDb, disconnectDb } from './config/db';
import { env } from './config/env';
import { startExtractionWorker } from './modules/extractions/extraction.worker';
import { startRunExecutor } from './modules/runs/run.executor';
import { logger } from './utils/logger';

// Anything that slips through gets logged and reported instead of vanishing.
process.on('unhandledRejection', (reason) => {
  logger.error({ err: reason }, 'Unhandled promise rejection');
  Sentry.captureException(reason);
});

process.on('uncaughtException', async (err) => {
  logger.fatal({ err }, 'Uncaught exception');
  Sentry.captureException(err);
  await Sentry.flush(2000);
  process.exit(1);
});

async function main() {
  await connectDb();

  const stopExecutor = startRunExecutor();
  const stopExtractions = startExtractionWorker();
  const server = createApp().listen(env.PORT, () => {
    logger.info({ port: env.PORT }, 'API listening');
  });

  // Close connections cleanly when the process is stopped or the host restarts it.
  const shutdown = (signal: string) => {
    logger.info({ signal }, 'Shutting down');
    stopExecutor();
    stopExtractions();

    // If something keeps a connection open, do not hang forever.
    setTimeout(() => process.exit(1), 10_000).unref();

    server.close(async () => {
      await disconnectDb();
      await Sentry.flush(2000);
      process.exit(0);
    });
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch(async (err) => {
  logger.fatal({ err }, 'Failed to start server');
  Sentry.captureException(err);
  await Sentry.flush(2000);
  process.exit(1);
});