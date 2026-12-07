'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { useAuth } from '@/providers/auth-provider';
import type { Role } from '@/types/user';

export type RoleRequestStatus = 'pending' | 'approved' | 'rejected';

export type RoleRequest = {
  id: string;
  userId: string;
  name: string;
  email: string;
  currentRole: Role;
  requestedRole: Role;
  note: string;
  status: RoleRequestStatus;
  createdAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
};

export type NewRoleRequest = {
  requestedRole: Role;
  note: string;
};

const ALL_KEY = ['role-requests'];
const MINE_KEY = ['role-requests', 'mine'];

/**
 * Role requests live on the server, so an admin sees what other people asked
 * for. (They used to live in localStorage, which only ever showed the person
 * who made the request their own copy.)
 */
export function useRoleRequests() {
  const { user, can } = useAuth();
  const isAdmin = can('users:manage');
  const queryClient = useQueryClient();

  const mine = useQuery({
    queryKey: MINE_KEY,
    queryFn: async () => (await api.get<RoleRequest[]>('/role-requests/mine')).data,
  });

  const all = useQuery({
    queryKey: ALL_KEY,
    queryFn: async () => (await api.get<RoleRequest[]>('/role-requests')).data,
    enabled: isAdmin,
  });

  const create = useMutation({
    mutationFn: async (input: { requestedRole: Role; note: string }) =>
      (await api.post<RoleRequest>('/role-requests', input)).data,
    onSuccess: (request) => {
      toast.success(`Request sent — an admin can approve the ${request.requestedRole} role in Settings.`);
      queryClient.invalidateQueries({ queryKey: ALL_KEY });
      queryClient.invalidateQueries({ queryKey: MINE_KEY });
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Could not send the request')),
  });

  const resolve = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: 'approved' | 'rejected' }) =>
      (await api.patch<RoleRequest>(`/role-requests/${id}`, { status })).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ALL_KEY });
      queryClient.invalidateQueries({ queryKey: MINE_KEY });
      // The list of people and their roles changed, and so may the signed-in
      // user's own permissions.
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['me'] });
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Could not update the request')),
  });

  const requests = isAdmin ? (all.data ?? []) : (mine.data ?? []);

  const pendingFor = (userId: string) =>
    requests.find((request) => request.userId === userId && request.status === 'pending');

  return {
    requests,
    pendingCount: requests.filter((request) => request.status === 'pending').length,
    pendingFor,
    submit: (input: NewRoleRequest) =>
      create.mutate({ requestedRole: input.requestedRole, note: input.note }),
    // The callbacks let the caller wait for the answer instead of assuming
    // that the change went through.
    resolve: (
      id: string,
      status: 'approved' | 'rejected',
      options?: {
        onSuccess?: (request: RoleRequest) => void;
        onSettled?: () => void;
      },
    ) => resolve.mutate({ id, status }, options),
    isSubmitting: create.isPending,
    isResolving: resolve.isPending,
    /** The signed-in person's own request, if it is still waiting. */
    ownPending: mine.data?.find((request) => request.status === 'pending'),
    userId: user.id,
  };
}
