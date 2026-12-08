'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Moon, Search, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import {
  AnimatedActivityIcon,
  AnimatedGaugeIcon,
  AnimatedInboxIcon,
} from '@/components/landing/animated-icons';
import { useRuns } from '@/hooks/useRun';
import { useUiStore } from '@/lib/ui-store';
import { cn } from '@/lib/utils';

const quickLinks = [
  { href: '/dashboard', label: 'Home', icon: AnimatedGaugeIcon },
  { href: '/tickets', label: 'Tickets', icon: AnimatedInboxIcon },
  { href: '/runs', label: 'Runs', icon: AnimatedActivityIcon },
] as const;

export function MobileBottomBar() {
  const pathname = usePathname();
  const setCommandOpen = useUiStore((s) => s.setCommandOpen);
  const { resolvedTheme, setTheme } = useTheme();
  const { data: runs } = useRuns();

  const pendingApprovals = runs?.filter((run) => run.status === 'waiting_approval').length ?? 0;

  return (
    <div
      data-mobile-bottom-nav
      className="pointer-events-none fixed inset-x-3 bottom-[max(0.625rem,env(safe-area-inset-bottom))] z-40 transition-all duration-200 md:hidden"
    >
      <nav
        aria-label="Mobile quick navigation"
        className="pointer-events-auto mx-auto max-w-sm rounded-2xl bg-gradient-to-r from-brand-1/45 via-brand-2/40 to-brand-3/45 p-[1.5px] shadow-[0_12px_30px_-8px_color-mix(in_oklab,var(--brand-1)_35%,transparent)]"
      >
        <div className="glass grid grid-cols-5 items-center gap-0.5 rounded-[15px] px-1 py-1.5">
          {quickLinks.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className="relative flex flex-col items-center justify-center rounded-xl py-0.5 transition-all active:scale-90"
              >
                <span
                  className={cn(
                    'relative flex size-7 items-center justify-center rounded-lg transition-colors duration-200',
                    active
                      ? 'bg-brand-gradient shadow-brand text-white'
                      : 'border border-border/70 bg-muted/70 text-muted-foreground',
                  )}
                >
                  <Icon className="size-3.5" />
                  {href === '/runs' && pendingApprovals > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-amber-500 px-1 text-[9px] font-semibold text-white">
                      {pendingApprovals > 9 ? '9+' : pendingApprovals}
                    </span>
                  )}
                </span>
                <span
                  className={cn(
                    'mt-1 text-[9px] leading-none font-semibold tracking-tight',
                    active ? 'text-brand-1' : 'text-muted-foreground',
                  )}
                >
                  {label}
                </span>
              </Link>
            );
          })}

          <button
            type="button"
            aria-label="Search"
            onClick={() => setCommandOpen(true)}
            className="relative flex flex-col items-center justify-center rounded-xl py-0.5 transition-all active:scale-90"
          >
            <span className="flex size-7 items-center justify-center rounded-lg border border-border/70 bg-muted/70 text-muted-foreground transition-colors duration-200">
              <Search className="size-3.5" />
            </span>
            <span className="mt-1 text-[9px] leading-none font-semibold tracking-tight text-muted-foreground">
              Search
            </span>
          </button>

          <button
            type="button"
            aria-label="Toggle theme"
            onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
            className="relative flex flex-col items-center justify-center rounded-xl py-0.5 transition-all active:scale-90"
          >
            <span className="flex size-7 items-center justify-center rounded-lg border border-border/70 bg-muted/70 text-muted-foreground transition-colors duration-200">
              <Sun className="size-3.5 dark:hidden" />
              <Moon className="hidden size-3.5 dark:block" />
            </span>
            <span className="mt-1 text-[9px] leading-none font-semibold tracking-tight text-muted-foreground">
              Theme
            </span>
          </button>
        </div>
      </nav>
    </div>
  );
}
