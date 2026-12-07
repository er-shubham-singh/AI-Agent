'use client';

import Link from 'next/link';
import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ArrowRight, Eye, EyeOff, KeyRound, Lock, Mail, Sparkles } from 'lucide-react';
import { DemoAccounts } from '@/components/auth/demo-accounts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLogin } from '@/hooks/useAuth';
import { getErrorMessage } from '@/lib/errors';
import { loginSchema, type LoginInput } from '@/lib/validations/auth';

export default function LoginPage() {
  const login = useLogin();
  const [showPassword, setShowPassword] = useState(false);
  // Stays true from a successful sign-in until the page unmounts, so the
  // button keeps saying what is happening instead of snapping back to "Sign in".
  const [redirecting, setRedirecting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const busy = login.isPending || redirecting;

  return (
    <div className="relative overflow-hidden rounded-2xl border bg-card/90 p-6 shadow-xl backdrop-blur sm:p-8">
      <div aria-hidden className="bg-brand-gradient absolute inset-x-0 top-0 h-1" />

      <span className="flex size-11 items-center justify-center rounded-xl bg-brand-soft text-brand-1">
        <Sparkles className="size-5" />
      </span>
      <h1 className="mt-5 text-2xl font-semibold tracking-tight">Welcome back</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Sign in to your agent operations workspace.
      </p>

      <form
        onSubmit={handleSubmit((values) =>
          login.mutate(values, { onSuccess: () => setRedirecting(true) }),
        )}
        noValidate
        className="mt-6 space-y-4"
      >
        <div className="space-y-2">
          <Label htmlFor="email">Work email</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              autoFocus
              placeholder="you@company.com"
              className="h-10 pl-9"
              aria-invalid={!!errors.email}
              {...register('email')}
            />
          </div>
          {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="password">Password</Label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-brand-1 underline-offset-4 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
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

        <Button
          type="submit"
          className="bg-brand-gradient shadow-brand h-10 w-full text-white hover:brightness-105"
          disabled={busy}
        >
          {busy ? 'Signing in…' : 'Sign in'}
          {!busy && <ArrowRight className="size-4" />}
        </Button>

        {login.isError && (
          <div
            role="alert"
            className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            <p>{getErrorMessage(login.error, 'Sign in failed. Check your email and password.')}</p>
            <Link
              href="/forgot-password"
              className="mt-1.5 inline-flex items-center gap-1.5 font-medium underline underline-offset-2"
            >
              <KeyRound className="size-3.5" />
              Forgot your password? Reset it
            </Link>
          </div>
        )}
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        New to the platform?{' '}
        <Link href="/register" className="font-medium text-foreground underline underline-offset-4">
          Create an account
        </Link>
      </p>

      <DemoAccounts />
    </div>
  );
}
