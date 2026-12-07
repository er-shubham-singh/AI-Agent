import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import type { Ticket, TicketFilters, TicketStatus } from '@/types/ticket';

export type TicketQuery = TicketFilters & { search?: string; page?: number; limit?: number };

export interface TicketPage {
  items: Ticket[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export function useTickets(query: TicketQuery = {}) {
  return useQuery({
    queryKey: ['tickets', query],
    queryFn: async () => (await api.get<TicketPage>('/tickets', { params: query })).data,
    placeholderData: keepPreviousData, // keep old rows visible while the next page loads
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
  return useMutation({
    mutationFn: async ({ id, assignedAgent }: { id: string; assignedAgent: string }) =>
      (await api.patch<Ticket>(`/tickets/${id}`, { assignedAgent })).data,
    onSuccess: (ticket) => {
      toast.success(`${ticket.id} reassigned to ${ticket.assignedAgent}`);
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
      queryClient.invalidateQueries({ queryKey: ['ticket', ticket.id] });
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Reassignment failed')),
  });
}

export function useUpdateTicketStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: TicketStatus }) =>
      (await api.patch<Ticket>(`/tickets/${id}`, { status })).data,
    onSuccess: (ticket) => {
      toast.success(`${ticket.id} is now ${ticket.status}`);
      // Refreshes the list, the dashboard counts (['tickets', 'stats']) and the open ticket.
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
      queryClient.invalidateQueries({ queryKey: ['ticket', ticket.id] });
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Could not change the status')),
  });
}