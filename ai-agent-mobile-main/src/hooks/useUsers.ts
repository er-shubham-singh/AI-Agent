import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { useToast } from '@/components/ui/Toast';
import type { Role, User } from '@/types/user';

export function useUsers(enabled = true) {
  return useQuery({
    queryKey: ['users'],
    queryFn: async () => (await api.get<User[]>('/users')).data,
    enabled,
  });
}

export function useUpdateUserRole() {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: async ({ id, role }: { id: string; role: Role }) =>
      (await api.patch<User>(`/users/${id}`, { role })).data,
    onSuccess: (user) => {
      toast.success(`${user.name} is now ${user.role}`);
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Could not change role')),
  });
}
