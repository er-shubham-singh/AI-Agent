import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { UPLOAD_TIMEOUT_MS } from '@/lib/config';
import { useToast } from '@/components/ui/Toast';
import type { ProfileFormValues } from '@/lib/validations/profile';
import type { User } from '@/types/user';

/** A picture the user picked, ready to be sent as multipart form data. */
export type PickedPicture = {
  uri: string;
  name: string;
  mimeType: string;
  size?: number;
};

/** Keeps the signed-in user in step with the profile the server stored. */
function useStoreProfileUser() {
  const queryClient = useQueryClient();
  return (user: User) => {
    queryClient.setQueryData(['me'], user);
    // The people list shows the same picture and name.
    queryClient.invalidateQueries({ queryKey: ['users'] });
  };
}

export function useUpdateProfile() {
  const storeProfileUser = useStoreProfileUser();
  const toast = useToast();
  return useMutation({
    mutationFn: async (values: ProfileFormValues) =>
      (await api.patch<User>('/users/me', values)).data,
    onSuccess: (user) => {
      storeProfileUser(user);
      toast.success('Profile saved');
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Could not save your profile')),
  });
}

export function useUploadAvatar() {
  const storeProfileUser = useStoreProfileUser();
  const toast = useToast();
  return useMutation({
    mutationFn: async (picture: PickedPicture) => {
      // React Native's FormData takes a plain object with a file:// uri.
      const form = new FormData();
      form.append('file', {
        uri: picture.uri,
        name: picture.name,
        type: picture.mimeType,
      } as unknown as Blob);
      // Must override the instance's JSON content type, or axios would turn the form into JSON.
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
  const toast = useToast();
  return useMutation({
    mutationFn: async () => (await api.delete<User>('/users/me/avatar')).data,
    onSuccess: (user) => {
      storeProfileUser(user);
      toast.success('Picture removed');
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Could not remove the picture')),
  });
}
