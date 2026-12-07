'use client';

import Link from 'next/link';
import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ArrowRight, Eye, EyeOff, KeyRound, Link2Off, Loader2 } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useResetPassword } from '@/hooks/useAuth';
import { supportMailto } from '@/lib/contact';
import { getErrorMessage } from '@/lib/errors';
import { resetPasswordSchema, type ResetPasswordInput } from '@/lib/validations/auth';
import { cn } from '@/lib/utils';

export function ResetPasswordForm({ token }: { token: string }) {
  const reset = useResetPassword();
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token, password: '', confirmPassword: '' },
  });

  if (!token) {
    return (
      <div className="relative overflow-hidden rounded-2xl border bg-card/90 p-6 shadow-xl backdrop-blur sm:p-8">
        <div aria-hidden className="bg-brand-gradient absolute inset-x-0 top-0 h-1" />

        <span className="flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand-1">
          <Link2Off className="size-5" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">Reset link incomplete</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This page needs the link from your reset email. Request a new one and use the link that
          arrives.
        </p>

        <Link
          href="/forgot-password"
          className={cn(
            buttonVariants(),
            'bg-brand-gradient shadow-brand mt-6 h-10 w-full text-white hover:brightness-105',
          )}
        >
          Request a new link
          <ArrowRight className="size-4" />
        </Link>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          Still stuck?{' '}
          <a
            href={supportMailto('Password reset help')}
            className="font-medium text-foreground underline underline-offset-4"
          >
            Email us
          </a>
        </p>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border bg-card/90 p-6 shadow-xl backdrop-blur sm:p-8">
      <div aria-hidden className="bg-brand-gradient absolute inset-x-0 top-0 h-1" />

      <span className="flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand-1">
        <KeyRound className="size-5" />
      </span>
      <h1 className="mt-5 text-2xl font-semibold tracking-tight">Choose a new password</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Pick something you have not used before. You will sign in with it straight after.
      </p>

      <form onSubmit={handleSubmit((values) => reset.mutate(values))} noValidate className="mt-6 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="password">New password</Label>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              autoFocus
              placeholder="At least 8 characters"
              className="h-10 pr-10 pl-9"
              aria-invalid={!!errors.password}
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute top-1/2 right-2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm new password</Label>
          <Input
            id="confirmPassword"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Type it again"
            className="h-10"
            aria-invalid={!!errors.confirmPassword}
            {...register('confirmPassword')}
          />
          {errors.confirmPassword && (
            <p className="text-sm text-destructive">{errors.confirmPassword.message}</p>
          )}
        </div>

        <Button
          type="submit"
          className="bg-brand-gradient shadow-brand h-10 w-full text-white hover:brightness-105"
          disabled={reset.isPending}
        >
          {reset.isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Saving…
            </>
          ) : (
            <>
              Update password
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>

        {reset.isError && (
          <p
            role="alert"
            className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {getErrorMessage(reset.error, 'Could not reset your password. Request a new link.')}
          </p>
        )}
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 font-medium text-foreground underline underline-offset-4"
        >
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
