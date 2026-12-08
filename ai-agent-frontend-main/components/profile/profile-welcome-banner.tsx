'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { AnimatedSparklesIcon } from '@/components/landing/animated-icons';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAuth } from '@/providers/auth-provider';

/**
 * Shown right after registration (?welcome=1) so new users can upload images
 * and customize optional profile details, or skip directly to the dashboard.
 */
export function ProfileWelcomeBanner() {
  const searchParams = useSearchParams();
  const { user } = useAuth();

  if (searchParams.get('welcome') !== '1') return null;

  const firstName = user.name.split(' ')[0];
  const filledCount = [
    user.avatarUrl,
    user.jobTitle,
    user.phone,
    user.department,
    user.location,
    user.bio,
    user.skills,
  ].filter(Boolean).length;

  return (
    <section className="glass-card animate-fade-up relative mb-5 overflow-hidden rounded-2xl border-brand-1/25 p-4 sm:p-5">
      <div aria-hidden className="bg-brand-gradient absolute inset-x-0 top-0 h-1" />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="min-w-0 space-y-1">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.16em] text-brand-1 uppercase">
            <AnimatedSparklesIcon className="size-3.5" />
            Step 2 of 2 · Profile setup
          </p>
          <h2 className="text-lg font-semibold tracking-tight sm:text-xl">
            Welcome, {firstName}! Personalize your profile
          </h2>
          <p className="text-xs text-muted-foreground sm:text-sm">
            Upload a profile photo and fill in any details you&apos;d like teammates to see (
            {filledCount}/7 optional items added).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard"
            className={cn(
              buttonVariants({ size: 'sm' }),
              'btn-sheen bg-brand-gradient shadow-brand w-full rounded-full px-4 text-white hover:brightness-105 sm:w-auto',
            )}
          >
            <CheckCircle2 className="size-3.5" />
            Continue to dashboard
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
