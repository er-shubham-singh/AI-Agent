import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { useToast } from '@/components/ui/Toast';
import type { Page } from '@/types/pagination';
import type { Run } from '@/types/run';

const RECENT_LIMIT = 100;
const isActiveRun = (r: Run) => r.status === 'running' || r.status === 'waiting_approval';

export function useRun(id: string | null) {
  return useQuery({
    queryKey: ['run', id],
    queryFn: async () => (await api.get<Run>(`/runs/${id}`)).data,
    enabled: !!id,
    retry: false,
    // Poll while the run is active; stop when it finishes or the request fails.
    refetchInterval: (query) => {
      if (query.state.status === 'error') return false;
      const status = query.state.data?.status;
      return status === 'completed' || status === 'failed' ? false : 1500;
    },
  });
}

export function useRunDecision(id: string) {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: async (decision: 'approved' | 'rejected') =>
      (await api.post<Run>(`/runs/${id}/decision`, { decision })).data,
    onSuccess: (run, decision) => {
      queryClient.setQueryData(['run', id], run);
      toast.success(decision === 'approved' ? 'Step approved' : 'Step rejected');
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Could not submit decision')),
  });
}

/** The newest 100 runs as a plain array. Used by the dashboard. */
export function useRuns() {
  return useQuery({
    queryKey: ['runs', 'recent'],
    queryFn: async () =>
      (await api.get<Page<Run>>('/runs', { params: { limit: RECENT_LIMIT } })).data,
    select: (data) => data.items,
    // Poll fast while active, and gently in the background so the header bell
    // catches newly arriving runs and approvals automatically.
    refetchInterval: (query) => {
      if (query.state.status === 'error') return false;
      return query.state.data?.items.some(isActiveRun) ? 3000 : 15_000;
    },
  });
}

export type RunQuery = {
  status?: Run['status'];
  search?: string;
  page?: number;
  limit?: number;
};

/** One page of runs, for the runs list. */
export function useRunsPage(params: RunQuery = {}) {
  return useQuery({
    queryKey: ['runs', 'page', params],
    queryFn: async () => (await api.get<Page<Run>>('/runs', { params })).data,
    placeholderData: keepPreviousData, // keep old rows visible while the next page loads
    refetchInterval: (query) => {
      if (query.state.status === 'error') return false;
      return query.state.data?.items.some(isActiveRun) ? 3000 : false;
    },
  });
}
