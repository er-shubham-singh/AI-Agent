import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import type { Page } from '@/types/pagination';
import type { Run } from '@/types/run';

const RECENT_LIMIT = 100;
const isActiveRun = (r: Run) => r.status === 'running' || r.status === 'waiting_approval';

export function useRun(id: string) {
  return useQuery({
    queryKey: ['run', id],
    queryFn: async () => (await api.get<Run>(`/runs/${id}`)).data,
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
  return useMutation({
    mutationFn: async (decision: 'approved' | 'rejected') =>
      (await api.post<Run>(`/runs/${id}/decision`, { decision })).data,
    onSuccess: async (run, decision) => {
      // A poll that was already on its way must not land after the decision
      // and put the old state back on screen.
      await queryClient.cancelQueries({ queryKey: ['run', id] });
      queryClient.setQueryData(['run', id], run);
      toast.success(decision === 'approved' ? 'Step approved' : 'Step rejected');
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Could not submit decision')),
  });
}

/** The newest 100 runs as a plain array. Used by the dashboard, sidebar, bell and command palette. */
export function useRuns() {
  return useQuery({
    queryKey: ['runs', 'recent'],
    queryFn: async () =>
      (await api.get<Page<Run>>('/runs', { params: { limit: RECENT_LIMIT } })).data,
    select: (data) => data.items,
    // Poll quickly while any run is active, and gently in the background so
    // the header bell counter catches newly arriving runs/approvals live.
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

/** One page of runs, for the runs table. */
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