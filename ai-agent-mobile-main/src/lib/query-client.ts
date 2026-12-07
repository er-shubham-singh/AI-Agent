import { QueryClient } from '@tanstack/react-query';

/**
 * The same settings the web app uses. React Query v5 names them the same way.
 */
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  });
}
