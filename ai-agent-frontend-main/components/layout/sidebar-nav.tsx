'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, ShieldAlert } from 'lucide-react';
import {
  AnimatedActivityIcon,
  AnimatedCpuIcon,
  AnimatedGaugeIcon,
  AnimatedInboxIcon,
  AnimatedKeyIcon,
  AnimatedScanIcon,
  AnimatedUsersIcon,
  AnimatedWorkflowIcon,
} from '@/components/landing/animated-icons';
import { useRuns } from '@/hooks/useRun';
import { navGroups, navItems } from '@/lib/navigation';
import { useUiStore } from '@/lib/ui-store';
import { cn } from '@/lib/utils';
import { useAuth } from '@/providers/auth-provider';

const animatedNavIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  '/dashboard': AnimatedGaugeIcon,
  '/chat': AnimatedCpuIcon,
  '/profile': AnimatedUsersIcon,
  '/tickets': AnimatedInboxIcon,
  '/workflows': AnimatedWorkflowIcon,
  '/extractions': AnimatedScanIcon,
  '/runs': AnimatedActivityIcon,
  '/settings': AnimatedKeyIcon,
};

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { can } = useAuth();
  const setHelpOpen = useUiStore((s) => s.setHelpOpen);
  const { data: runs } = useRuns();

  const pendingApprovals = runs?.filter((run) => run.status === 'waiting_approval').length ?? 0;

  return (
    <nav className="flex h-full flex-col p-3" aria-label="Workspace navigation">
      <div className="flex-1 space-y-5">
        {navGroups.map((group) => {
          const items = navItems.filter(
            (item) => item.group === group && (!item.permission || can(item.permission)),
          );
          if (items.length === 0) return null;

          return (
            <div key={group}>
              <p className="px-2.5 pb-1.5 text-[10px] font-semibold tracking-[0.16em] text-muted-foreground/80 uppercase">
                {group}
              </p>
              <div className="space-y-1">
                {items.map(({ href, label, icon: FallbackIcon }) => {
                  const active = pathname === href || pathname.startsWith(`${href}/`);
                  const NavIcon = animatedNavIcons[href] ?? FallbackIcon;
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={onNavigate}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'group relative flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm transition-all duration-200',
                        active
                          ? 'border border-brand-1/20 bg-brand-soft/80 font-semibold text-brand-1 shadow-xs'
                          : 'border border-transparent text-muted-foreground hover:bg-muted/70 hover:text-foreground',
                      )}
                    >
                      <span
                        aria-hidden
                        className={cn(
                          'bg-brand-gradient absolute top-2 bottom-2 left-0 w-0.5 rounded-full transition-opacity',
                          active ? 'opacity-100' : 'opacity-0',
                        )}
                      />
                      <span
                        className={cn(
                          'flex size-7 shrink-0 items-center justify-center rounded-lg transition-colors',
                          active
                            ? 'bg-brand-gradient text-white shadow-xs'
                            : 'bg-muted/70 text-muted-foreground group-hover:bg-brand-soft/70 group-hover:text-brand-1',
                        )}
                      >
                        <NavIcon className="size-4" />
                      </span>
                      <span className="flex-1 truncate">{label}</span>
                      {href === '/runs' && pendingApprovals > 0 && (
                        <span className="flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                          <ShieldAlert className="size-2.5 animate-pulse" />
                          {pendingApprovals}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 border-t border-border/80 pt-3">
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            setHelpOpen(true);
          }}
          className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
        >
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-muted/70">
            <BookOpen className="size-3.5" />
          </span>
          <span className="flex-1 text-left">Platform guide</span>
          <span className="rounded-md border bg-card px-1.5 py-0.5 text-[10px] text-muted-foreground">
            ?
          </span>
        </button>
      </div>
    </nav>
  );
}
