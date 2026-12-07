import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import type { ExtractionJob } from '@/types/extraction';
import type { Page } from '@/types/pagination';

const RECENT_LIMIT = 100;
const isActive = (j: ExtractionJob) => j.status === 'queued' || j.status === 'processing';

/** The newest 100 jobs as a plain array. Used by the dashboard and the onboarding checklist. */
export function useExtractions() {
  return useQuery({
    queryKey: ['extractions', 'recent'],
    queryFn: async () =>
      (await api.get<Page<ExtractionJob>>('/extractions', { params: { limit: RECENT_LIMIT } })).data,
    select: (data) => data.items,
    refetchInterval: (query) => {
      if (query.state.status === 'error') return false;
      return query.state.data?.items.some(isActive) ? 2000 : false;
    },
  });
}

export type ExtractionQuery = { search?: string; page?: number; limit?: number };

/** One page of jobs, for the extractions list. */
export function useExtractionsPage(params: ExtractionQuery = {}) {
  return useQuery({
    queryKey: ['extractions', 'page', params],
    queryFn: async () => (await api.get<Page<ExtractionJob>>('/extractions', { params })).data,
    placeholderData: keepPreviousData,
    refetchInterval: (query) => {
      if (query.state.status === 'error') return false;
      return query.state.data?.items.some(isActive) ? 2000 : false;
    },
  });
}

export function useExtraction(id: string) {
  return useQuery({
    queryKey: ['extraction', id],
    queryFn: async () => (await api.get<ExtractionJob>(`/extractions/${id}`)).data,
    retry: false,
    refetchInterval: (query) => {
      if (query.state.status === 'error') return false;
      const job = query.state.data;
      return job && isActive(job) ? 1500 : false;
    },
  });
}

export function useUploadExtraction() {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: async (file: File) => {
      const form = new FormData();
      form.append('file', file);
      // Must override the instance's JSON content type, or axios would turn the form into JSON.
      return (
        await api.post<ExtractionJob>('/extractions', form, {
          headers: { 'Content-Type': 'multipart/form-data' },
        })
      ).data;
    },
    onSuccess: (job) => {
      toast.success(`${job.fileName} uploaded`);
      // Matches both the "recent" and the "page" lists.
      queryClient.invalidateQueries({ queryKey: ['extractions'] });
      router.push(`/extractions/${job.id}`);
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Upload failed')),
  });
}