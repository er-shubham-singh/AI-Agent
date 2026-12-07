import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { UPLOAD_TIMEOUT_MS } from '@/lib/config';
import { useToast } from '@/components/ui/Toast';
import type { ExtractionJob } from '@/types/extraction';
import type { Page } from '@/types/pagination';

const RECENT_LIMIT = 100;
const isActive = (j: ExtractionJob) => j.status === 'queued' || j.status === 'processing';

/** A file the user picked, ready to be sent as multipart form data. */
export type PickedFile = {
  uri: string;
  name: string;
  mimeType: string;
  size?: number;
};

/** The newest 100 jobs as a plain array. Used by the dashboard. */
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

export function useExtraction(id: string | null) {
  return useQuery({
    queryKey: ['extraction', id],
    queryFn: async () => (await api.get<ExtractionJob>(`/extractions/${id}`)).data,
    enabled: !!id,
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
  const toast = useToast();
  return useMutation({
    mutationFn: async (file: PickedFile) => {
      // React Native's FormData takes a plain object with a file:// uri.
      const form = new FormData();
      form.append('file', {
        uri: file.uri,
        name: file.name,
        type: file.mimeType,
      } as unknown as Blob);
      // Must override the instance's JSON content type, or axios would turn the form into JSON.
      return (
        await api.post<ExtractionJob>('/extractions', form, {
          headers: { 'Content-Type': 'multipart/form-data' },
          timeout: UPLOAD_TIMEOUT_MS,
        })
      ).data;
    },
    onSuccess: (job) => {
      toast.success(`${job.fileName} uploaded`);
      // Matches both the "recent" and the "page" lists.
      queryClient.invalidateQueries({ queryKey: ['extractions'] });
      router.push(`/extraction/${job.id}`);
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Upload failed')),
  });
}
