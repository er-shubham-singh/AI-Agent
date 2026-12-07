import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { TicketPriority, TicketStatus } from '@/types/ticket';

export interface TicketStats {
  total: number;
  open: number;
  resolved: number;
  urgentOpen: number;
  byStatus: { status: TicketStatus; count: number }[];
  byPriority: { priority: TicketPriority; count: number }[];
}

export function useTicketStats() {
  return useQuery({
    queryKey: ['tickets', 'stats'], // starts with 'tickets', so a reassignment refreshes it too
    queryFn: async () => (await api.get<TicketStats>('/tickets/stats')).data,
  });
}
