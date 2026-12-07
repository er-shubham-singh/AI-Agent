/** Makes user text safe to put inside a regular expression. */
export const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Reads ?search from a query string: trimmed, capped at 100 characters, empty if missing. */
export function parseSearch(query: unknown): string {
  const value = (query as { search?: unknown } | null | undefined)?.search;
  return typeof value === 'string' ? value.trim().slice(0, 100) : '';
}