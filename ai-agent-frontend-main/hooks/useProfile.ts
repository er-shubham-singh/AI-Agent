import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import type { ProfileInput } from '@/lib/validations/profile';
import type { User } from '@/types/user';

// A picture can be bigger than the usual request timeout on a slow connection.
const UPLOAD_TIMEOUT_MS = 30_000;

/** Keeps the signed-in user in step with the profile the server stored. */
function useStoreProfileUser() {
  const queryClient = useQueryClient();
  return (user: User) => {
    queryClient.setQueryData(['me'], user);
    // The admin user list shows the same picture and name.
    queryClient.invalidateQueries({ queryKey: ['users'] });
  };
}

export function useUpdateProfile() {
  const storeProfileUser = useStoreProfileUser();
  return useMutation({
    mutationFn: async (data: ProfileInput) => (await api.patch<User>('/users/me', data)).data,
    onSuccess: (user) => {
      storeProfileUser(user);
      toast.success('Profile saved');
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Could not save your profile')),
  });
}

export function useUploadAvatar() {
  const storeProfileUser = useStoreProfileUser();
  return useMutation({
    mutationFn: async (file: File) => {
      const form = new FormData();
      form.append('file', file);
      return (
        await api.post<User>('/users/me/avatar', form, {
          headers: { 'Content-Type': 'multipart/form-data' },
          timeout: UPLOAD_TIMEOUT_MS,
        })
      ).data;
    },
    onSuccess: (user) => {
      storeProfileUser(user);
      toast.success('Picture updated');
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Could not upload that picture')),
  });
}

export function useRemoveAvatar() {
  const storeProfileUser = useStoreProfileUser();
  return useMutation({
    mutationFn: async () => (await api.delete<User>('/users/me/avatar')).data,
    onSuccess: (user) => {
      storeProfileUser(user);
      toast.success('Picture removed');
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Could not remove the picture')),
  });
}
