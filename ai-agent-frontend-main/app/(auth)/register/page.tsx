'use client';

import Link from 'next/link';
import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { ArrowRight, Check, Eye, EyeOff, Lock, Mail, UserRound } from 'lucide-react';
import { DemoAccounts } from '@/components/auth/demo-accounts';
import { GoogleAuthButton } from '@/components/auth/google-auth-button';
import { AnimatedShieldIcon } from '@/components/landing/animated-icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useRegister } from '@/hooks/useAuth';
import { registerSchema, type RegisterInput } from '@/lib/validations/auth';
import { cn } from '@/lib/utils';

const fields = [
  {
    name: 'name',
    label: 'Full name',
    type: 'text',
    autoComplete: 'name',
    placeholder: 'Priya Sharma',
    icon: UserRound,
  },
  {
    name: 'email',
    label: 'Work email',
    type: 'email',
    autoComplete: 'email',
    placeholder: 'you@company.com',
    icon: Mail,
  },
  {
    name: 'password',
    label: 'Password',
    type: 'password',
    autoComplete: 'new-password',
    placeholder: 'Create a password',
    icon: Lock,
  },
  {
    name: 'confirmPassword',
    label: 'Confirm password',
    type: 'password',
    autoComplete: 'new-password',
    placeholder: 'Repeat your password',
    icon: Lock,
  },
] as const;

export default function RegisterPage() {
  const registerUser = useRegister();
  const [visible, setVisible] = useState<Record<string, boolean>>({});
  // Stays true from a successful sign-up until the page unmounts, so the
  // button keeps saying what is happening instead of snapping back.
  const [redirecting, setRedirecting] = useState(false);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });

  const busy = registerUser.isPending || redirecting;

  const password = useWatch({ control, name: 'password' }) ?? '';
  const rules = [
    { label: '8+ characters', met: password.length >= 8 },
    { label: 'Uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'A number', met: /[0-9]/.test(password) },
  ];

  return (
    <div className="glass-card relative overflow-hidden rounded-3xl p-6 shadow-xl sm:p-8">
      <div aria-hidden className="bg-brand-gradient absolute inset-x-0 top-0 h-1" />

      {/* Segmented mode switcher */}
      <div className="mb-6 grid grid-cols-2 rounded-full border border-border/80 bg-muted/70 p-1 text-xs font-semibold">
        <Link
          href="/login"
          className="flex h-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
        >
          Sign in
        </Link>
        <span className="bg-brand-gradient shadow-brand flex h-8 items-center justify-center rounded-full text-white">
          Sign up
        </span>
      </div>

      <div className="flex items-start gap-3.5">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand-1 ring-1 ring-brand-1/20">
          <AnimatedShieldIcon className="size-5" />
        </span>
        <div>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Create your account</h1>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
            Start with read-only access, then ask an admin for a role.
          </p>
        </div>
      </div>

      <GoogleAuthButton dividerLabel="or sign up with email" disabled={busy} />

      <form
        onSubmit={handleSubmit((values) =>
          registerUser.mutate(values, { onSuccess: () => setRedirecting(true) }),
        )}
        noValidate
        className="mt-4 space-y-4"
      >
        {fields.map((f) => {
          const Icon = f.icon;
          const isPassword = f.type === 'password';
          return (
            <div key={f.name} className="space-y-1.5">
              <Label htmlFor={f.name} className="text-xs font-medium text-muted-foreground">
                {f.label}
              </Label>
              <div className="relative">
                <Icon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id={f.name}
                  type={isPassword && visible[f.name] ? 'text' : f.type}
                  autoComplete={f.autoComplete}
                  placeholder={f.placeholder}
                  className={cn('h-11 rounded-xl bg-background/75 pl-10', isPassword && 'pr-10')}
                  aria-invalid={!!errors[f.name]}
                  {...register(f.name)}
                />
                {isPassword && (
                  <button
                    type="button"
                    onClick={() => setVisible((v) => ({ ...v, [f.name]: !v[f.name] }))}
                    className="absolute top-1/2 right-2.5 flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    aria-label={
                      visible[f.name]
                        ? `Hide ${f.label.toLowerCase()}`
                        : `Show ${f.label.toLowerCase()}`
                    }
                  >
                    {visible[f.name] ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                )}
              </div>
              {f.name === 'password' && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {rules.map((rule) => (
                    <span
                      key={rule.label}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-medium transition-colors',
                        rule.met
                          ? 'border-emerald-300/60 bg-emerald-500/10 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                          : 'border-border/80 bg-background/60 text-muted-foreground',
                      )}
                    >
                      <Check className="size-2.5" />
                      {rule.label}
                    </span>
                  ))}
                </div>
              )}
              {errors[f.name] && (
                <p className="text-xs text-destructive">{errors[f.name]?.message}</p>
              )}
            </div>
          );
        })}

        <Button
          type="submit"
          className="btn-sheen bg-brand-gradient shadow-brand h-11 w-full rounded-full text-sm font-semibold text-white transition-all hover:brightness-110 active:scale-[0.99]"
          disabled={busy}
        >
          {busy ? 'Creating account…' : 'Create account'}
          {!busy && <ArrowRight className="size-4" />}
        </Button>
      </form>

      <p className="mt-4 rounded-xl border border-border/70 bg-muted/50 px-3.5 py-2.5 text-[11px] leading-relaxed text-muted-foreground">
        New accounts start as <span className="font-semibold text-foreground">viewers</span>. An
        administrator can grant agent or admin permissions from Settings.
      </p>

      <p className="mt-3 text-center text-[11px] leading-relaxed text-muted-foreground">
        By creating an account you agree to our{' '}
        <Link href="/terms" className="font-medium text-foreground underline underline-offset-4">
          Terms and conditions
        </Link>{' '}
        and{' '}
        <Link href="/privacy" className="font-medium text-foreground underline underline-offset-4">
          Privacy policy
        </Link>
        .
      </p>

      <p className="mt-4 text-center text-xs text-muted-foreground sm:text-sm">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-brand-1 underline-offset-4 hover:underline">
          Sign in
        </Link>
      </p>

      <DemoAccounts />
    </div>
  );
}
