'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { ArrowRight, Play, ShieldCheck, Ticket, UploadCloud, UserRound } from 'lucide-react';
import {
  AnimatedSparklesIcon,
  AnimatedShieldIcon,
} from '@/components/landing/animated-icons';
import { UserAvatar } from '@/components/profile/user-avatar';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAuth } from '@/providers/auth-provider';

const subscribeNoop = () => () => {};

function greetingFor(hour: number) {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function DashboardGreeting() {
  const { user, can } = useAuth();
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  const now = mounted ? new Date() : null;
  const firstName = user.name.split(' ')[0];

  return (
    <section className="glass-card animate-fade-up relative mb-6 overflow-hidden rounded-2xl p-5 sm:p-6">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(38rem_18rem_at_0%_-20%,color-mix(in_oklab,var(--brand-1)_16%,transparent),transparent_70%)]"
      />
      <div
        aria-hidden
        className="bg-grid mask-fade-b pointer-events-none absolute inset-0 opacity-45"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-16 -right-12 hidden size-64 rounded-full border border-brand-1/10 sm:block"
      >
        <div className="absolute inset-6 rounded-full border border-dashed border-brand-2/15 animate-spin-slow" />
      </div>

      <div className="relative flex flex-wrap items-start justify-between gap-5">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-brand-1/20 bg-brand-soft/75 px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-brand-1 uppercase">
            <AnimatedSparklesIcon className="size-3.5" />
            Workspace overview
          </p>
          <h1 className="mt-2.5 text-2xl font-semibold tracking-tight sm:text-3xl">
            {now ? `${greetingFor(now.getHours())}, ` : 'Welcome back, '}
            {firstName}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {now
              ? `${now.toLocaleDateString('en-IN', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                })} · Here's what your agents are doing.`
              : 'Here’s what your agents are doing.'}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {can('workflows:run') && (
              <Link
                href="/workflows"
                className={cn(
                  buttonVariants({ size: 'sm' }),
                  'bg-brand-gradient shadow-brand btn-sheen rounded-full px-4 text-white hover:brightness-105',
                )}
              >
                <Play className="size-3.5" />
                Run a workflow
              </Link>
            )}
            {can('extractions:upload') && (
              <Link
                href="/extractions"
                className={cn(
                  buttonVariants({ size: 'sm', variant: 'outline' }),
                  'gap-1.5 rounded-full bg-background/60 px-3.5 backdrop-blur-sm',
                )}
              >
                <UploadCloud className="size-3.5" />
                Upload document
              </Link>
            )}
            <Link
              href="/tickets"
              className={cn(
                buttonVariants({ size: 'sm', variant: 'ghost' }),
                'gap-1.5 rounded-full px-3.5',
              )}
            >
              <Ticket className="size-3.5" />
              View tickets
              <ArrowRight className="size-3" />
            </Link>
            <Link
              href="/profile"
              className={cn(
                buttonVariants({ size: 'sm', variant: 'outline' }),
                'gap-1.5 rounded-full bg-background/60 px-3.5 backdrop-blur-sm',
              )}
            >
              <UserRound className="size-3.5" />
              My profile
            </Link>
          </div>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:shrink-0">
          <Link
            href="/profile"
            className="group flex items-center gap-3 rounded-2xl border border-border/75 bg-background/75 p-3 backdrop-blur-sm transition-colors hover:border-brand-1/35"
          >
            <UserAvatar
              name={user.name}
              avatarUrl={user.avatarUrl}
              size={44}
              className="shadow-brand shrink-0 ring-2 ring-brand-soft"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {user.jobTitle
                  ? `${user.jobTitle}${user.department ? ` · ${user.department}` : ''}`
                  : user.email}
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-brand-1">
                {user.avatarUrl && user.jobTitle && user.bio
                  ? 'View or edit profile →'
                  : 'Complete your profile →'}
              </p>
            </div>
          </Link>

          <div className="hidden flex-wrap gap-2 sm:flex">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50/90 px-3 py-1 text-xs font-medium text-emerald-700 backdrop-blur-sm dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
              </span>
              Agents ready
            </span>
            <span className="flex items-center gap-1.5 rounded-full border border-border/70 bg-background/70 px-3 py-1 text-xs text-muted-foreground backdrop-blur-sm">
              <AnimatedShieldIcon className="size-3.5 text-brand-1" />
              {user.role.charAt(0).toUpperCase() + user.role.slice(1)} access
            </span>
            <span className="sr-only">
              <ShieldCheck />
              Risky steps need approval
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
