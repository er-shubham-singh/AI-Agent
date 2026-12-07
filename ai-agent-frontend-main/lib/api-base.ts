/**
 * Where the API lives.
 *
 * In development and on Vercel this is a relative path: the Next server
 * forwards /api to the backend (see next.config.ts). That keeps the session
 * cookie on the same host as the app, so it is always sent.
 *
 * The fallback matters: the variable is inlined at build time, so a build
 * without it would otherwise turn into the string "undefined".
 */
export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? '/api';
