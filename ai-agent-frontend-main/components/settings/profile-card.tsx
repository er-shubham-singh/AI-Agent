'use client';

import Link from 'next/link';
import { BadgeCheck, Sparkles, SquarePen } from 'lucide-react';
import { UserAvatar } from '@/components/profile/user-avatar';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useAuth } from '@/providers/auth-provider';

/**
 * A short summary of the signed-in user's profile. The profile itself lives on
 * the profile page, where it can be changed.
 */
export function ProfileCard() {
  const { user } = useAuth();

  const optional = [
    { label: 'Picture', value: user.avatarUrl ? 'Added' : '' },
    { label: 'Job title', value: user.jobTitle ?? '' },
    { label: 'Phone', value: user.phone ?? '' },
    { label: 'Bio', value: user.bio ?? '' },
  ];

  // name + email + role always exist, then the optional details.
  const total = 3 + optional.length;
  const done = 3 + optional.filter((field) => field.value.trim().length > 0).length;
  const percent = Math.round((done / total) * 100);
  const missing = optional.filter((field) => !field.value.trim());

  const summary =
    percent === 100
      ? 'Profile complete — everything is filled in.'
      : `${missing.length} detail${missing.length === 1 ? '' : 's'} left: ${missing
          .map((field) => field.label.toLowerCase())
          .join(', ')}.`;

  return (
    <Card className="relative mb-5 overflow-hidden">
      <div aria-hidden className="bg-brand-gradient absolute inset-x-0 top-0 h-0.5" />
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <UserAvatar name={user.name} avatarUrl={user.avatarUrl} size={44} className="shadow-brand" />
          <div className="min-w-0">
            <CardTitle className="truncate text-base">{user.name}</CardTitle>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-soft px-2.5 py-1 text-[11px] font-medium text-brand-1 capitalize">
            <BadgeCheck className="size-3" />
            {user.role}
          </span>
        </div>
        <Link
          href="/profile"
          className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
        >
          <SquarePen className="size-3.5" />
          Open profile
        </Link>
      </CardHeader>

      <CardContent className="space-y-4">
        <div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Profile completion</span>
            <span className="font-semibold">{percent}%</span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Profile completion"
            className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted"
          >
            <div
              className="bg-brand-gradient h-full rounded-full transition-all duration-500"
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
            {percent === 100 ? (
              <Sparkles className="size-3 text-brand-1" />
            ) : (
              <span aria-hidden className="size-1.5 rounded-full bg-brand-1" />
            )}
            {summary}
          </p>
        </div>

        <dl className="grid gap-2 sm:grid-cols-2">
          {optional.map((field) => (
            <div key={field.label} className="rounded-lg bg-muted/50 px-3 py-2">
              <dt className="text-[10px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                {field.label}
              </dt>
              <dd className="mt-0.5 truncate text-sm">
                {field.value.trim() || <span className="text-muted-foreground/70">Not added yet</span>}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
