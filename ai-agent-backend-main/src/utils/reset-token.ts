import { createHash, randomBytes } from 'node:crypto';
import { env } from '../config/env';

const RESET_TOKEN_TTL_MINUTES = 30;

/** A fresh random token for a reset link. Only the hash of it is ever stored. */
export function createResetToken() {
  const token = randomBytes(32).toString('hex');
  return { token, tokenHash: hashResetToken(token) };
}

/** Tokens are stored hashed, so a database leak cannot be used to reset passwords. */
export const hashResetToken = (token: string) =>
  createHash('sha256').update(token).digest('hex');

export const resetTokenExpiry = () => new Date(Date.now() + RESET_TOKEN_TTL_MINUTES * 60 * 1000);

/**
 * The first origin of CLIENT_ORIGIN.
 *
 * CLIENT_ORIGIN may hold a comma-separated list so several frontends can be
 * allowed at once. A reset link can only point at one of them, so the first
 * one is used.
 */
function firstClientOrigin() {
  return (env.CLIENT_ORIGIN.split(',')[0] ?? '').trim().replace(/\/+$/, '');
}

/** The link the user clicks. It points at the frontend, not at the API. */
export function buildResetUrl(token: string) {
  return `${firstClientOrigin()}/reset-password?token=${token}`;
}

/**
 * The same link, but pointing at the mobile app through its deep link scheme.
 * Returns null when no mobile scheme is configured.
 */
export function buildMobileResetUrl(token: string) {
  if (!env.MOBILE_ORIGIN) return null;
  // Require an explicit scheme (e.g. "bookmywarehouse://") so plain text/numbers
  // cannot produce broken relative links in reset emails.
  const raw = env.MOBILE_ORIGIN.trim();
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) return null;
  const origin = raw.replace(/\/+$/, '');
  return `${origin}${origin.endsWith(':') ? '/' : ''}/reset-password?token=${token}`;
}
