import type { CookieOptions, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env, isProd } from '../config/env';

export const AUTH_COOKIE = 'token'; // the frontend's proxy.ts checks this exact name
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

/**
 * Header a native client sends to say it cannot use cookies. When it is
 * present the login/register responses carry the JWT in the body as well.
 *
 * The web app never sends this header, so the token stays out of the JSON
 * body there and the httpOnly cookie keeps doing its job.
 */
export const BEARER_MODE_HEADER = 'x-auth-mode';
export const BEARER_MODE_VALUE = 'bearer';

export function wantsBearerToken(req: Request): boolean {
  return req.headers[BEARER_MODE_HEADER] === BEARER_MODE_VALUE;
}

export function signToken(userId: string) {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: MAX_AGE_SECONDS,
  });
}

export function verifyToken(token: string): string {
  const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
  if (typeof payload === 'string' || !payload.sub) throw new Error('Invalid token');
  return payload.sub;
}

const cookieOptions: CookieOptions = {
  httpOnly: true, // JavaScript in the browser can't read it, which limits XSS damage
  secure: isProd, // HTTPS only in production
  sameSite: 'lax',
  path: '/',
};

export function setAuthCookie(res: Response, token: string) {
  res.cookie(AUTH_COOKIE, token, { ...cookieOptions, maxAge: MAX_AGE_SECONDS * 1000 });
}

export function clearAuthCookie(res: Response) {
  res.clearCookie(AUTH_COOKIE, cookieOptions);
}