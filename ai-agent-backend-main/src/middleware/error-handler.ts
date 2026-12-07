//404 and central error handling
import type { ErrorRequestHandler, RequestHandler } from 'express';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { isProd } from '../config/env';
import { HttpError } from '../utils/http-error';

export const notFoundHandler: RequestHandler = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  if (err instanceof HttpError) {
    // A deliberate 5xx still needs to show up in the log.
    if (err.status >= 500) req.log.error({ err }, 'Request failed');
    res.status(err.status).json({ message: err.message, details: err.details });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      message: err.issues[0]?.message ?? 'Invalid request',
      details: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    });
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    res.status(400).json({ message: `Invalid ${err.path}` });
    return;
  }

  // A document that does not match the schema (for example an empty file
  // name) is the caller's fault, not a broken server.
  if (err instanceof mongoose.Error.ValidationError) {
    res.status(400).json({
      message: err.message,
      details: Object.values(err.errors).map((e) => ({
        path: e.path,
        message: e.message,
      })),
    });
    return;
  }

  // Duplicate key (for example, an email that is already registered).
  if (typeof err === 'object' && err !== null && (err as { code?: number }).code === 11000) {
    res.status(409).json({ message: 'That value is already in use' });
    return;
  }

  // Errors that already carry a client status: a malformed json body, a body
  // that is too large, a url parameter that cannot be decoded. They are the
  // caller's fault, so they are answered with their own status instead of
  // being reported as a broken server.
  const status = Number(
    (err as { status?: number })?.status ?? (err as { statusCode?: number })?.statusCode,
  );
  if (Number.isInteger(status) && status >= 400 && status < 500) {
    // Only an error that says it is safe to show passes its own message on.
    const expose = (err as { expose?: boolean }).expose === true;
    res.status(status).json({ message: expose ? String(err.message ?? 'Bad request') : 'Bad request' });
    return;
  }

  // Anything else is an unexpected server error: log it with the request id.
  req.log.error({ err }, 'Request failed');
  res.status(500).json({
    message: isProd ? 'Something went wrong' : String(err?.message ?? err),
    requestId: String(req.id),
  });
};