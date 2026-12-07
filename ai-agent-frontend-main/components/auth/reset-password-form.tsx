'use client';

import Link from 'next/link';
import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ArrowRight, Eye, EyeOff, KeyRound, Link2Off, Loader2, Lock } from 'lucide-react';
import { AnimatedKeyIcon } from '@/components/landing/animated-icons';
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
      <div className="glass-card relative overflow-hidden rounded-3xl p-6 shadow-xl sm:p-8">
        <div aria-hidden className="bg-brand-gradient absolute inset-x-0 top-0 h-1" />

        <span className="flex size-11 items-center justify-center rounded-2xl bg-brand-soft text-brand-1 ring-1 ring-brand-1/20">
          <Link2Off className="size-5" />
        </span>
        <h1 className="mt-5 text-xl font-semibold tracking-tight sm:text-2xl">
          Reset link incomplete
        </h1>
        <p className="mt-2 text-xs text-muted-foreground sm:text-sm">
          This page needs the link from your reset email. Request a new one and use the link that
          arrives.
        </p>

        <Link
          href="/forgot-password"
          className={cn(
            buttonVariants(),
            'btn-sheen bg-brand-gradient shadow-brand mt-6 h-11 w-full rounded-full text-sm font-semibold text-white hover:brightness-110',
          )}
        >
          Request a new link
          <ArrowRight className="size-4" />
        </Link>

        <p className="mt-4 text-center text-xs text-muted-foreground sm:text-sm">
          Still stuck?{' '}
          <a
            href={supportMailto('Password reset help')}
            className="font-semibold text-brand-1 underline-offset-4 hover:underline"
          >
            Email us
          </a>
        </p>
      </div>
    );
  }

  return (
    <div className="glass-card relative overflow-hidden rounded-3xl p-6 shadow-xl sm:p-8">
      <div aria-hidden className="bg-brand-gradient absolute inset-x-0 top-0 h-1" />

      <div className="flex items-start gap-3.5">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand-1 ring-1 ring-brand-1/20">
          <AnimatedKeyIcon className="size-5" />
        </span>
        <div>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
            Choose a new password
          </h1>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            Pick something you have not used before. You will sign in with it straight after.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit((values) => reset.mutate(values))}
        noValidate
        className="mt-6 space-y-4"
      >
        <div className="space-y-1.5">
          <Label htmlFor="password" className="text-xs font-medium text-muted-foreground">
            New password
          </Label>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              autoFocus
              placeholder="At least 8 characters"
              className="h-11 rounded-xl bg-background/75 pr-10 pl-10"
              aria-invalid={!!errors.password}
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute top-1/2 right-2.5 flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="confirmPassword" className="text-xs font-medium text-muted-foreground">
            Confirm new password
          </Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="confirmPassword"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Type it again"
              className="h-11 rounded-xl bg-background/75 pl-10"
              aria-invalid={!!errors.confirmPassword}
              {...register('confirmPassword')}
            />
          </div>
          {errors.confirmPassword && (
            <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>
          )}
        </div>

        <Button
          type="submit"
          className="btn-sheen bg-brand-gradient shadow-brand h-11 w-full rounded-full text-sm font-semibold text-white hover:brightness-110"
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
            className="rounded-xl border border-destructive/25 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive sm:text-sm"
          >
            {getErrorMessage(reset.error, 'Could not reset your password. Request a new link.')}
          </p>
        )}
      </form>

      <p className="mt-5 text-center text-xs text-muted-foreground sm:text-sm">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 font-semibold text-brand-1 underline-offset-4 hover:underline"
        >
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
