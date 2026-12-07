'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { HelpCircle, Home, Layers, Sparkles, Workflow } from 'lucide-react';
import { cn } from '@/lib/utils';

const bottomNavItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/product', label: 'Product', icon: Layers },
  { href: '/how-it-works', label: 'Flow', icon: Workflow },
  { href: '/use-cases', label: 'Cases', icon: Sparkles },
  { href: '/faq', label: 'FAQ', icon: HelpCircle },
];

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Vuronix-style floating bottom dock shown on mobile & tablet viewports. */
export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <div
      data-mobile-bottom-nav
      className="pointer-events-none fixed inset-x-3 bottom-2.5 z-40 transition-all duration-200 lg:hidden"
    >
      <nav
        aria-label="Mobile quick navigation"
        className="pointer-events-auto mx-auto max-w-sm rounded-2xl bg-gradient-to-r from-brand-1/45 via-brand-2/40 to-brand-3/45 p-[1.5px] shadow-[0_12px_30px_-8px_color-mix(in_oklab,var(--brand-1)_35%,transparent)]"
      >
        <div className="glass grid grid-cols-5 items-center gap-0.5 rounded-[15px] px-1 py-1.5">
          {bottomNavItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className="relative flex flex-col items-center justify-center rounded-xl py-0.5 transition-all active:scale-90"
              >
                <span
                  className={cn(
                    'flex size-7 items-center justify-center rounded-lg transition-colors duration-200',
                    active
                      ? 'bg-brand-gradient shadow-brand text-white'
                      : 'border border-border/70 bg-muted/70 text-muted-foreground',
                  )}
                >
                  <Icon className="size-3.5" />
                </span>
                <span
                  className={cn(
                    'mt-1 text-[9px] leading-none font-semibold tracking-tight',
                    active ? 'text-brand-1' : 'text-muted-foreground',
                  )}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
