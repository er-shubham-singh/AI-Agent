import type { Request } from 'express';
import { Types } from 'mongoose';
import { HttpError } from './http-error';

/** Reads a route parameter as a plain string (Express types it as string | string[]). */
export function param(req: Request, name: string): string {
  const value = req.params[name];
  const first = Array.isArray(value) ? value[0] : value;
  if (!first) throw HttpError.badRequest(`Missing ${name}`);
  return first;
}

/**
 * Reads a route parameter as the id of a document. An id that cannot be one
 * is answered with "not found", the same way every other router does it.
 */
export function objectIdParam(req: Request, name: string, message = 'Not found'): Types.ObjectId {
  const value = param(req, name);
  if (!Types.ObjectId.isValid(value)) throw HttpError.notFound(message);
  return new Types.ObjectId(value);
}
