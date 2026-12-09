import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { FormInput } from '@/components/ui/FormField';
import { useToast } from '@/components/ui/Toast';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import {
  changePasswordSchema,
  setPasswordSchema,
  type ChangePasswordInput,
} from '@/lib/validations/auth';
import type { User } from '@/types/user';

type FormValues = {
  currentPassword?: string;
  newPassword: string;
  confirmPassword: string;
};

/** Lets the signed-in person change or set their password. */
export function ChangePasswordDialog({
  open,
  onClose,
  hasPassword = true,
}: {
  open: boolean;
  onClose: () => void;
  hasPassword?: boolean;
}) {
  return (
    <ChangePasswordDialogInner
      key={hasPassword ? 'change' : 'set'}
      open={open}
      onClose={onClose}
      hasPassword={hasPassword}
    />
  );
}

function ChangePasswordDialogInner({
  open,
  onClose,
  hasPassword = true,
}: {
  open: boolean;
  onClose: () => void;
  hasPassword?: boolean;
}) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);

  const schema = hasPassword ? changePasswordSchema : setPasswordSchema;
  const { control, handleSubmit, reset } = useForm<FormValues>({
    resolver: zodResolver(schema) as never,
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setBusy(true);
    try {
      await api.post('/auth/change-password', {
        ...(hasPassword ? { currentPassword: (values as ChangePasswordInput).currentPassword } : {}),
        newPassword: values.newPassword,
      });
      queryClient.setQueryData<User>(['me'], (prev) =>
        prev ? { ...prev, hasPassword: true } : prev,
      );
      toast.success(hasPassword ? 'Password changed' : 'Password set');
      reset({ currentPassword: '', newPassword: '', confirmPassword: '' });
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not update your password'));
    } finally {
      setBusy(false);
    }
  });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={hasPassword ? 'Change password' : 'Set a password'}
      description={
        hasPassword
          ? 'You stay signed in after the change.'
          : 'Create a password so you can also sign in with your email.'
      }
      footer={
        <>
          <Button
            label="Cancel"
            variant="outline"
            style={{ flex: 1 }}
            onPress={onClose}
            disabled={busy}
          />
          <Button
            label={busy ? 'Saving…' : hasPassword ? 'Change password' : 'Set password'}
            style={{ flex: 1 }}
            loading={busy}
            disabled={busy}
            onPress={() => void onSubmit()}
          />
        </>
      }
    >
      {hasPassword ? (
        <FormInput
          control={control}
          name="currentPassword"
          label="Current password"
          placeholder="Enter your current password"
          secureTextEntry
          autoComplete="current-password"
        />
      ) : null}
      <FormInput
        control={control}
        name="newPassword"
        label="New password"
        placeholder="At least 8 characters"
        secureTextEntry
        autoComplete="new-password"
        hint="Needs an uppercase letter and a number."
      />
      <FormInput
        control={control}
        name="confirmPassword"
        label="Confirm new password"
        placeholder="Type it again"
        secureTextEntry
        autoComplete="new-password"
      />
    </Dialog>
  );
}
