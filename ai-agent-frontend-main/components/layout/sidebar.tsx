import Link from 'next/link';
import { Logo } from '@/components/brand/logo';
import { AnimatedOrbitIcon } from '@/components/landing/animated-icons';
import { SidebarNav } from './sidebar-nav';
import { SidebarUser } from './sidebar-user';

export function Sidebar() {
  return (
    <aside
      data-tour="sidebar"
      className="relative hidden w-64 shrink-0 flex-col border-r border-border/80 bg-sidebar/90 backdrop-blur-xl md:flex"
    >
      <div className="flex h-14 shrink-0 items-center border-b border-border/80 px-4">
        <Link
          href="/dashboard"
          aria-label="Nexora.ai dashboard"
          className="transition-transform duration-200 hover:scale-[1.02]"
        >
          <Logo markClassName="size-8 rounded-full" />
        </Link>
      </div>

      <div className="px-3 pt-3">
        <div className="glass-card flex items-center justify-between gap-2 rounded-xl px-3 py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand-1">
              <AnimatedOrbitIcon className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold">Operations room</p>
              <p className="truncate text-[10px] text-muted-foreground">Supervised AI</p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-75" />
              <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
            </span>
            Live
          </span>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <SidebarNav />
      </div>

      <SidebarUser />
    </aside>
  );
}
