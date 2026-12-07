import { z } from 'zod';

const paginationQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

/** Reads ?page and ?limit from the query string, with safe limits. */
export function parsePagination(query: unknown) {
  const { page, limit } = paginationQuery.parse(query);
  return { page, limit, skip: (page - 1) * limit };
}

/** The part of the response that tells the frontend how many pages exist. */
export function pageMeta(total: number, page: number, limit: number) {
  return { total, page, limit, pages: Math.max(1, Math.ceil(total / limit)) };
}