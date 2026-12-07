import * as Sentry from '@sentry/node';
import type { HydratedDocument } from 'mongoose';
import { logger } from '../../utils/logger';
import { Extraction, formatExtractionId, type IExtractedField, type IExtraction } from './extraction.model';
import { extractFieldsFromText, extractionLlmEnabled } from './extraction.llm';
import { DocumentReadError, readPdfText } from './extraction.reader';
import { readFile } from './extraction.storage';

const MAX_ATTEMPTS = 3;
const STUCK_AFTER_MS = 5 * 60 * 1000;
const JOB_TIMEOUT_MS = 90_000;

const GENERIC_FAILURE = 'The document could not be processed. Please try again later.';

// Placeholder output used when no model key is set, so a laptop without a key still works.
function sampleFields(fileName: string): IExtractedField[] {
  return [
    { field: 'Document', value: fileName.replace(/\.[^.]+$/, ''), confidence: 0.99 },
    { field: 'Vendor', value: 'Sharma Logistics Pvt Ltd', confidence: 0.97 },
    { field: 'Invoice number', value: 'INV-2026-0142', confidence: 0.95 },
    { field: 'Invoice date', value: '2026-11-05', confidence: 0.93 },
    { field: 'Subtotal', value: '₹42,500.00', confidence: 0.9 },
    { field: 'GST (18%)', value: '₹7,650.00', confidence: 0.82 },
    { field: 'Total', value: '₹50,150.00', confidence: 0.96 },
    { field: 'Payment terms', value: 'Net 30', confidence: 0.64 },
  ];
}

type JobDoc = HydratedDocument<IExtraction>;
type JobResult = { fields: IExtractedField[]; documentType?: string };

function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Extraction timed out')), ms);
    work.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

async function runExtraction(job: JobDoc): Promise<JobResult> {
  // No model key: keep the old simulated behavior.
  if (!extractionLlmEnabled) {
    // A file called exactly "fail" is the way to try the failure path by hand.
    // Any other name is a real document, so "failed-delivery-note.pdf" must
    // not be treated as a broken file.
    if (/^fail(\.[^.]+)?$/i.test(job.fileName)) {
      throw new DocumentReadError(
        'Could not read this document. The file may be corrupted or password-protected.',
      );
    }
    return { fields: sampleFields(job.fileName), documentType: 'Sample data' };
  }

  if (!job.fileId) {
    throw new DocumentReadError(
      'The original file was not stored, so this job cannot be processed. Please upload it again.',
    );
  }
  if (job.mimeType !== 'application/pdf') {
    throw new DocumentReadError(
      'Reading text from images is not supported yet. Please upload a PDF.',
    );
  }

  const text = await readPdfText(await readFile(job.fileId));
  const output = await extractFieldsFromText(text);
  return { fields: output.fields, documentType: output.documentType };
}

// The status guard means a result is only written while the job is still "processing".
function finish(job: JobDoc, result: JobResult) {
  return Extraction.updateOne(
    { _id: job._id, status: 'processing' },
    {
      status: 'completed',
      fields: result.fields,
      documentType: result.documentType,
      finishedAt: new Date(),
      $unset: { error: 1 },
    },
  );
}

function fail(job: JobDoc, message: string) {
  return Extraction.updateOne(
    { _id: job._id, status: 'processing' },
    { status: 'failed', error: message, finishedAt: new Date() },
  );
}

/**
 * Claims the oldest queued job and processes it. Returns false when nothing was waiting.
 * Claiming is atomic, so two workers could never take the same job.
 */
export async function processNextExtraction(): Promise<boolean> {
  const job = await Extraction.findOneAndUpdate(
    { status: 'queued' },
    { status: 'processing', processingStartedAt: new Date(), $inc: { attempts: 1 } },
    { sort: { createdAt: 1, number: 1 }, returnDocument: 'after' },
  );
  if (!job) return false;

  const id = formatExtractionId(job.number);

  // A job that keeps getting interrupted is not retried forever.
  if ((job.attempts ?? 0) > MAX_ATTEMPTS) {
    await fail(job, 'Could not process this document after several attempts. Please upload it again.');
    logger.warn({ job: id }, 'Extraction gave up after repeated attempts');
    return true;
  }

  try {
    const result = await withTimeout(runExtraction(job), JOB_TIMEOUT_MS);
    await finish(job, result);
    logger.info({ job: id, fields: result.fields.length }, 'Extraction completed');
  } catch (err) {
    if (err instanceof DocumentReadError) {
      await fail(job, err.message);
      logger.info({ job: id, reason: err.message }, 'Extraction failed');
    } else {
      // Details stay in the log and Sentry. The user only sees a generic message.
      logger.error({ err, job: id }, 'Extraction crashed');
      Sentry.captureException(err, { tags: { area: 'extraction' }, extra: { job: id } });
      await fail(job, GENERIC_FAILURE);
    }
  }
  return true;
}

/** On startup: anything still marked "processing" was cut off by a restart. Only for a single instance. */
export async function requeueInterruptedExtractions() {
  const res = await Extraction.updateMany({ status: 'processing' }, { status: 'queued' });
  return res.modifiedCount;
}

/** While running: a job stuck in "processing" for too long goes back in the queue. */
export async function requeueStuckExtractions(now = new Date()) {
  const cutoff = new Date(now.getTime() - STUCK_AFTER_MS);
  const res = await Extraction.updateMany(
    {
      status: 'processing',
      $or: [{ processingStartedAt: { $lt: cutoff } }, { processingStartedAt: { $exists: false } }],
    },
    { status: 'queued' },
  );
  return res.modifiedCount;
}