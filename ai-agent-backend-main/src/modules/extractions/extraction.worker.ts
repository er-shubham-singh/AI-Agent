import * as Sentry from '@sentry/node';
import { logger } from '../../utils/logger';
import {
  processNextExtraction,
  requeueInterruptedExtractions,
  requeueStuckExtractions,
} from './extraction.processor';

const TICK_MS = 1500;
const STUCK_CHECK_EVERY_MS = 60_000;

/** Starts the background worker. Returns a function that stops it. Run one instance only. */
export function startExtractionWorker() {
  let busy = false;
  let stopped = false;
  let lastStuckCheck = Date.now();

  const tick = async () => {
    if (busy || stopped) return;
    busy = true;
    try {
      if (Date.now() - lastStuckCheck > STUCK_CHECK_EVERY_MS) {
        lastStuckCheck = Date.now();
        const count = await requeueStuckExtractions();
        if (count) logger.warn({ count }, 'Requeued stuck extraction jobs');
      }
      // Work through everything that is waiting, one job at a time.
      while (!stopped && (await processNextExtraction())) {
        // keep going until the queue is empty
      }
    } catch (err) {
      logger.error({ err }, 'Extraction worker error');
      Sentry.captureException(err);
    } finally {
      busy = false;
    }
  };

  void requeueInterruptedExtractions()
    .then((count) => {
      if (count) logger.warn({ count }, 'Requeued extraction jobs interrupted by a restart');
    })
    .catch((err) => logger.error({ err }, 'Could not requeue interrupted extraction jobs'))
    .finally(() => void tick());

  const timer = setInterval(() => void tick(), TICK_MS);
  return () => {
    stopped = true;
    clearInterval(timer);
  };
}