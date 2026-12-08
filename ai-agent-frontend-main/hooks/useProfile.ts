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

function useUploadProfileImage(endpoint: string, successMessage: string) {
  const storeProfileUser = useStoreProfileUser();
  return useMutation({
    mutationFn: async (file: File) => {
      const form = new FormData();
      form.append('file', file);
      return (
        await api.post<User>(endpoint, form, {
          headers: { 'Content-Type': 'multipart/form-data' },
          timeout: UPLOAD_TIMEOUT_MS,
        })
      ).data;
    },
    onSuccess: (user) => {
      storeProfileUser(user);
      toast.success(successMessage);
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Could not upload that picture')),
  });
}

function useRemoveProfileImage(endpoint: string, successMessage: string) {
  const storeProfileUser = useStoreProfileUser();
  return useMutation({
    mutationFn: async () => (await api.delete<User>(endpoint)).data,
    onSuccess: (user) => {
      storeProfileUser(user);
      toast.success(successMessage);
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Could not remove the picture')),
  });
}

export function useUploadAvatar() {
  return useUploadProfileImage('/users/me/avatar', 'Picture updated');
}

export function useRemoveAvatar() {
  return useRemoveProfileImage('/users/me/avatar', 'Picture removed');
}

export function useUploadCover() {
  return useUploadProfileImage('/users/me/cover', 'Cover image updated');
}

export function useRemoveCover() {
  return useRemoveProfileImage('/users/me/cover', 'Cover image removed');
}
