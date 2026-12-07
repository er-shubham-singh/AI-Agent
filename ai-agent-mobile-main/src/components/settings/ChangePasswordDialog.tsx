import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { FormInput } from '@/components/ui/FormField';
import { useToast } from '@/components/ui/Toast';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { changePasswordSchema, type ChangePasswordInput } from '@/lib/validations/auth';

/** Lets the signed-in person change their password. */
export function ChangePasswordDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const { control, handleSubmit, reset } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setBusy(true);
    try {
      await api.post('/auth/change-password', {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      toast.success('Password changed');
      reset({ currentPassword: '', newPassword: '', confirmPassword: '' });
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not change the password'));
    } finally {
      setBusy(false);
    }
  });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Change password"
      description="You stay signed in after the change."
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
            label={busy ? 'Saving…' : 'Change password'}
            style={{ flex: 1 }}
            loading={busy}
            disabled={busy}
            onPress={() => void onSubmit()}
          />
        </>
      }
    >
      <FormInput
        control={control}
        name="currentPassword"
        label="Current password"
        placeholder="Enter your current password"
        secureTextEntry
        autoComplete="current-password"
      />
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
