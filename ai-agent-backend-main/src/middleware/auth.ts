//(next) verify token, check role
import type { Request, RequestHandler } from 'express';
import { hasPermission, type Permission } from '../config/permissions';
import { toPublicUser, User } from '../modules/users/user.model';
import { HttpError } from '../utils/http-error';
import { AUTH_COOKIE, verifyToken } from '../utils/token';

/**
 * Reads the session token from the request.
 *
 * The web app sends an httpOnly cookie. Native clients (React Native, Expo)
 * have no shared cookie jar, so they send the same JWT in an
 * `Authorization: Bearer <token>` header instead. Both forms are signed with
 * the same secret and expire at the same time.
 */
function readToken(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) {
    const token = header.slice('Bearer '.length).trim();
    if (token) return token;
  }
  return req.cookies?.[AUTH_COOKIE];
}

/** Requires a valid session, and attaches the current user as req.user. */
export const authenticate: RequestHandler = async (req, _res, next) => {
  const token = readToken(req);
  if (!token) throw HttpError.unauthorized();

  let userId: string;
  try {
    userId = verifyToken(token);
  } catch {
    throw HttpError.unauthorized('Session expired. Please sign in again.');
  }

  const user = await User.findById(userId).select('+passwordHash');
  if (!user) throw HttpError.unauthorized();

  req.user = toPublicUser(user);
  next();
};

/** Use after `authenticate`. Responds 403 if the user's role lacks the permission. */
export const requirePermission =
  (permission: Permission): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) throw HttpError.unauthorized();
    if (!hasPermission(req.user.role, permission)) throw HttpError.forbidden();
    next();
  };