import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import type { Ticket, TicketPriority } from '@/types/ticket';

export type NewTicket = {
  subject: string;
  customer: string;
  description: string;
  priority: TicketPriority;
};

export function useCreateTicket() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: NewTicket) => (await api.post<Ticket>('/tickets', input)).data,
    onSuccess: (ticket) => {
      toast.success(`${ticket.id} created`);
      // Refreshes the ticket list and the dashboard counts.
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Could not create the ticket')),
  });
}