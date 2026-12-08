import type { ComponentType } from 'react';
import Link from 'next/link';
import { ArrowUpRight, type LucideIcon } from 'lucide-react';
import { Tilt3D } from '@/components/landing/tilt-3d';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

const tones = {
  brand: 'bg-brand-soft text-brand-1',
  sky: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
  emerald: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  amber: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
} as const;

const toneHairlines = {
  brand: 'bg-brand-gradient',
  sky: 'bg-gradient-to-r from-sky-500/80 via-sky-400/60 to-transparent',
  emerald: 'bg-gradient-to-r from-emerald-500/80 via-emerald-400/60 to-transparent',
  amber: 'bg-gradient-to-r from-amber-500/80 via-amber-400/60 to-transparent',
} as const;

export function KpiCard({
  label,
  value,
  hint,
  loading,
  icon: Icon,
  tone = 'brand',
  href,
}: {
  label: string;
  value: string | number | null;
  hint?: string;
  loading?: boolean;
  icon: LucideIcon | ComponentType<{ className?: string }>;
  tone?: keyof typeof tones;
  href?: string;
}) {
  const body = (
    <Tilt3D intensity={5} className="h-full rounded-2xl">
      <Card
        className={cn(
          'glass-card preserve-3d group relative h-full overflow-hidden rounded-2xl transition-all duration-300 hover:shadow-md',
          href && 'cursor-pointer',
        )}
      >
        <span
          aria-hidden
          className={cn(
            'pointer-events-none absolute inset-x-0 top-0 h-0.5 opacity-75 transition-opacity duration-300 group-hover:opacity-100',
            toneHairlines[tone],
          )}
        />
        <CardContent className="preserve-3d flex h-full flex-col justify-between gap-4">
          <div className="depth-3d-sm flex items-start justify-between gap-3">
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            <span
              className={cn(
                'flex size-9 shrink-0 items-center justify-center rounded-xl border border-border/50 shadow-xs',
                tones[tone],
              )}
            >
              <Icon className="size-4" />
            </span>
          </div>

          <div className="depth-3d-md space-y-1">
            {loading ? (
              <Skeleton className="h-9 w-24" />
            ) : (
              <p className="text-3xl font-semibold tracking-tight">{value ?? '—'}</p>
            )}
            {hint && !loading && <p className="text-xs text-muted-foreground">{hint}</p>}
          </div>

          {href && (
            <span className="depth-3d-sm absolute right-4 bottom-4 flex items-center gap-1 text-[11px] font-medium text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
              View
              <ArrowUpRight className="size-3" />
            </span>
          )}
        </CardContent>
      </Card>
    </Tilt3D>
  );

  return href ? (
    <Link
      href={href}
      className="block h-full rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      {body}
    </Link>
  ) : (
    body
  );
}
