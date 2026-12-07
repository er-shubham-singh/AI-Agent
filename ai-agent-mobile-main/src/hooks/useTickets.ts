import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { useToast } from '@/components/ui/Toast';
import type { Ticket, TicketFilters } from '@/types/ticket';

export type TicketQuery = TicketFilters & { search?: string; page?: number; limit?: number };

export interface TicketPage {
  items: Ticket[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export function useTickets(
  query: TicketQuery = {},
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: ['tickets', query],
    queryFn: async () => (await api.get<TicketPage>('/tickets', { params: query })).data,
    placeholderData: keepPreviousData, // keep old rows visible while the next page loads
    enabled: options.enabled ?? true,
  });
}

export function useTicket(id: string | null) {
  return useQuery({
    queryKey: ['ticket', id],
    queryFn: async () => (await api.get<Ticket>(`/tickets/${id}`)).data,
    enabled: !!id,
  });
}

export function useReassignTicket() {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: async ({
      id,
      assignedAgent,
      status,
    }: {
      id: string;
      assignedAgent?: string;
      status?: Ticket['status'];
    }) => (await api.patch<Ticket>(`/tickets/${id}`, { assignedAgent, status })).data,
    onSuccess: (ticket) => {
      toast.success(`${ticket.id} reassigned to ${ticket.assignedAgent}`);
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
      queryClient.invalidateQueries({ queryKey: ['ticket', ticket.id] });
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Reassignment failed')),
  });
}
