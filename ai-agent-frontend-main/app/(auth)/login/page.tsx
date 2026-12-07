'use client';

import Link from 'next/link';
import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { ArrowRight, Eye, EyeOff, KeyRound, Lock, Mail } from 'lucide-react';
import { DemoAccounts } from '@/components/auth/demo-accounts';
import { GoogleAuthButton } from '@/components/auth/google-auth-button';
import { AnimatedSparklesIcon } from '@/components/landing/animated-icons';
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
    <div className="glass-card relative overflow-hidden rounded-3xl p-6 shadow-xl sm:p-8">
      <div aria-hidden className="bg-brand-gradient absolute inset-x-0 top-0 h-1" />

      {/* Segmented mode switcher */}
      <div className="mb-6 grid grid-cols-2 rounded-full border border-border/80 bg-muted/70 p-1 text-xs font-semibold">
        <span className="bg-brand-gradient shadow-brand flex h-8 items-center justify-center rounded-full text-white">
          Sign in
        </span>
        <Link
          href="/register"
          className="flex h-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
        >
          Sign up
        </Link>
      </div>

      <div className="flex items-start gap-3.5">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand-1 ring-1 ring-brand-1/20">
          <AnimatedSparklesIcon className="size-5" />
        </span>
        <div>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Welcome back</h1>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
            Sign in to your agent operations workspace.
          </p>
        </div>
      </div>

      <GoogleAuthButton dividerLabel="or sign in with email" disabled={busy} />

      <form
        onSubmit={handleSubmit((values) =>
          login.mutate(values, { onSuccess: () => setRedirecting(true) }),
        )}
        noValidate
        className="mt-4 space-y-4"
      >
        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-xs font-medium text-muted-foreground">
            Work email
          </Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              autoFocus
              placeholder="you@company.com"
              className="h-11 rounded-xl bg-background/75 pl-10"
              aria-invalid={!!errors.email}
              {...register('email')}
            />
          </div>
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="password" className="text-xs font-medium text-muted-foreground">
              Password
            </Label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-brand-1 underline-offset-4 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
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

        <Button
          type="submit"
          className="btn-sheen bg-brand-gradient shadow-brand h-11 w-full rounded-full text-sm font-semibold text-white transition-all hover:brightness-110 active:scale-[0.99]"
          disabled={busy}
        >
          {busy ? 'Signing in…' : 'Sign in'}
          {!busy && <ArrowRight className="size-4" />}
        </Button>

        {login.isError && (
          <div
            role="alert"
            className="rounded-xl border border-destructive/25 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive sm:text-sm"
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

      <p className="mt-5 text-center text-xs text-muted-foreground sm:text-sm">
        New to the platform?{' '}
        <Link
          href="/register"
          className="font-semibold text-brand-1 underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>

      <DemoAccounts />
    </div>
  );
}
