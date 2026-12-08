'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { Check, Eye, EyeOff, KeyRound, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useChangePassword } from '@/hooks/useAuth';
import {
  changePasswordSchema,
  setPasswordSchema,
  type ChangePasswordInput,
} from '@/lib/validations/auth';
import { cn } from '@/lib/utils';

const allFields = [
  {
    name: 'currentPassword',
    label: 'Current password',
    autoComplete: 'current-password',
    placeholder: 'Enter your current password',
  },
  {
    name: 'newPassword',
    label: 'New password',
    autoComplete: 'new-password',
    placeholder: 'Create a new password',
  },
  {
    name: 'confirmPassword',
    label: 'Confirm new password',
    autoComplete: 'new-password',
    placeholder: 'Repeat your new password',
  },
] as const;

type FormValues = {
  currentPassword?: string;
  newPassword: string;
  confirmPassword: string;
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** False for accounts created with Google sign-in that have not set a password yet. */
  hasPassword?: boolean;
};

export function ChangePasswordDialog({ open, onOpenChange, hasPassword = true }: Props) {
  return (
    <ChangePasswordDialogInner
      key={hasPassword ? 'change' : 'set'}
      open={open}
      onOpenChange={onOpenChange}
      hasPassword={hasPassword}
    />
  );
}

function ChangePasswordDialogInner({ open, onOpenChange, hasPassword = true }: Props) {
  const changePassword = useChangePassword();
  const [visible, setVisible] = useState<Record<string, boolean>>({});
  const schema = hasPassword ? changePasswordSchema : setPasswordSchema;
  const fields = hasPassword ? allFields : allFields.slice(1);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema) as never,
  });

  const password = useWatch({ control, name: 'newPassword' }) ?? '';
  const rules = [
    { label: '8+ characters', met: password.length >= 8 },
    { label: 'Uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'A number', met: /[0-9]/.test(password) },
  ];

  function close() {
    reset();
    setVisible({});
    onOpenChange(false);
  }

  function submit(values: FormValues) {
    if (hasPassword) {
      changePassword.mutate(values as ChangePasswordInput, { onSuccess: close });
      return;
    }
    changePassword.mutate({ newPassword: values.newPassword }, { onSuccess: close });
  }

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? onOpenChange(true) : close())}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-brand-soft text-brand-1">
              <KeyRound className="size-4" />
            </span>
            {hasPassword ? 'Change password' : 'Set a password'}
          </DialogTitle>
          <DialogDescription>
            {hasPassword
              ? 'Confirm your current password, then choose a new one. You stay signed in.'
              : 'Create a password so you can also sign in with your email and password.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
          {fields.map((f) => {
            return (
              <div key={f.name} className="space-y-2">
                <Label htmlFor={f.name}>{f.label}</Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id={f.name}
                    type={visible[f.name] ? 'text' : 'password'}
                    autoComplete={f.autoComplete}
                    placeholder={f.placeholder}
                    className="h-10 pr-10 pl-9"
                    aria-invalid={!!errors[f.name]}
                    {...register(f.name)}
                  />
                  <button
                    type="button"
                    onClick={() => setVisible((v) => ({ ...v, [f.name]: !v[f.name] }))}
                    className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    aria-label={
                      visible[f.name]
                        ? `Hide ${f.label.toLowerCase()}`
                        : `Show ${f.label.toLowerCase()}`
                    }
                  >
                    {visible[f.name] ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
                {f.name === 'newPassword' && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {rules.map((rule) => (
                      <span
                        key={rule.label}
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors',
                          rule.met
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300'
                            : 'text-muted-foreground',
                        )}
                      >
                        <Check className="size-2.5" />
                        {rule.label}
                      </span>
                    ))}
                  </div>
                )}
                {errors[f.name] && (
                  <p className="text-sm text-destructive">{errors[f.name]?.message}</p>
                )}
              </div>
            );
          })}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-brand-gradient shadow-brand text-white hover:brightness-105"
              disabled={changePassword.isPending}
            >
              {changePassword.isPending
                ? 'Saving…'
                : hasPassword
                  ? 'Update password'
                  : 'Set password'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
