import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { LogoMark } from '@/components/brand/logo';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function CtaBanner({
  title = 'Ready to put your agents to work?',
  description = 'Create an account, get your role from an administrator, and start with a template. Your first supervised run is a few clicks away.',
  secondaryHref = '/login',
  secondaryLabel = 'Sign in',
}: {
  title?: string;
  description?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}) {
  return (
    <div className="glass-card relative overflow-hidden rounded-3xl border border-brand-1/25 p-8 text-center shadow-lg sm:p-12">
      <div
        aria-hidden
        className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(60%_60%_at_50%_0%,black,transparent)] opacity-35"
      />
      <div
        aria-hidden
        className="bg-brand-gradient pointer-events-none absolute -top-32 left-1/2 h-64 w-[40rem] -translate-x-1/2 rounded-full opacity-18 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 size-80 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-brand-1/15"
      />
      <div className="relative">
        <div className="animate-stage-3d mx-auto inline-flex">
          <LogoMark className="shadow-brand size-13 rounded-2xl" />
        </div>
        <h2 className="mt-5 text-2xl font-semibold tracking-[-0.025em] sm:text-3xl lg:text-[2.35rem]">
          {title}
        </h2>
        <p className="mx-auto mt-3.5 max-w-xl text-base leading-relaxed text-muted-foreground">
          {description}
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/register"
            className={cn(
              buttonVariants({ size: 'lg' }),
              'group btn-sheen bg-brand-gradient shadow-brand h-11 rounded-full px-6 text-sm font-medium text-white transition-all hover:-translate-y-0.5 hover:brightness-110 active:scale-95',
            )}
          >
            Create your account
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link
            href={secondaryHref}
            className={cn(
              buttonVariants({ variant: 'outline', size: 'lg' }),
              'glass-card h-11 rounded-full px-6 text-sm font-medium transition-all hover:-translate-y-0.5 hover:border-brand-1/40 hover:bg-accent/60 active:scale-95',
            )}
          >
            {secondaryLabel}
          </Link>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          No credit card required · New accounts start read-only
        </p>
      </div>
    </div>
  );
}
