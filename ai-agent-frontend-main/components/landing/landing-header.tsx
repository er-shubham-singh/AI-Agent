'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  ArrowRight,
  HelpCircle,
  Home,
  Layers,
  Mail,
  ShieldCheck,
  Sparkles,
  Workflow,
  X,
} from 'lucide-react';
import { Logo } from '@/components/brand/logo';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const navLinks = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/product', label: 'Product', icon: Layers },
  { href: '/how-it-works', label: 'How it works', icon: Workflow },
  { href: '/use-cases', label: 'Use cases', icon: Sparkles },
  { href: '/security', label: 'Security', icon: ShieldCheck },
  { href: '/faq', label: 'FAQ', icon: HelpCircle },
];

function isActivePath(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

function MorphMenuIcon({ open }: { open: boolean }) {
  return (
    <span
      className="relative flex h-3.5 w-4 flex-col items-center justify-between"
      aria-hidden="true"
    >
      <span
        className={cn(
          'h-[2px] w-4 origin-center rounded-full bg-current transition-all duration-200',
          open && 'translate-y-[6px] rotate-45',
        )}
      />
      <span
        className={cn(
          'h-[2px] w-3 self-end rounded-full bg-current transition-all duration-150',
          open && 'scale-x-0 opacity-0',
        )}
      />
      <span
        className={cn(
          'h-[2px] w-4 origin-center rounded-full bg-current transition-all duration-200',
          open && '-translate-y-[6px] -rotate-45',
        )}
      />
    </span>
  );
}

export function LandingHeader() {
  const pathname = usePathname();
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const open = openForPath === pathname;
  const setOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    setOpenForPath((curr) => {
      const currentOpen = curr === pathname;
      const shouldOpen = typeof next === 'function' ? next(currentOpen) : next;
      return shouldOpen ? pathname : null;
    });
  };

  return (
    <>
      <header className="sticky top-2 z-50 mx-auto mt-2 mb-1 w-full max-w-7xl px-3 sm:top-3 sm:mt-3 sm:px-6 lg:px-8">
        <div className="rounded-full bg-gradient-to-r from-brand-1/40 via-brand-2/35 to-brand-3/40 p-[1.5px] shadow-[0_10px_28px_-10px_color-mix(in_oklab,var(--brand-1)_28%,transparent)]">
          <div className="glass flex h-12 w-full items-center justify-between gap-3 rounded-full px-3.5 sm:h-[52px] sm:px-5">
            <Link
              href="/"
              aria-label="Nexora.ai home"
              className="group inline-flex shrink-0 items-center transition-transform duration-200 hover:scale-[1.02]"
            >
              <Logo
                markClassName="size-8 rounded-full transition-transform duration-300 group-hover:rotate-[-6deg]"
                subtitle={null}
              />
            </Link>

            <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
              {navLinks.map((item) => {
                const active = isActivePath(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'rounded-full border px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-all',
                      active
                        ? 'border-brand-1/25 bg-brand-soft text-brand-1 shadow-xs'
                        : 'border-transparent text-muted-foreground hover:bg-brand-soft/60 hover:text-foreground',
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="hidden items-center gap-2 lg:flex">
              <ThemeToggle />
              <Link
                href="/contact"
                className={cn(
                  'rounded-full border px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-all',
                  isActivePath(pathname, '/contact')
                    ? 'border-brand-1/25 bg-brand-soft text-brand-1 shadow-xs'
                    : 'border-transparent text-muted-foreground hover:bg-brand-soft/60 hover:text-foreground',
                )}
              >
                Contact
              </Link>
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: 'ghost', size: 'sm' }),
                  'h-8 rounded-full px-3 text-[13px] font-medium text-muted-foreground hover:bg-brand-soft/60 hover:text-foreground',
                )}
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ size: 'sm' }),
                  'group btn-sheen bg-brand-gradient shadow-brand h-8.5 rounded-full px-4 text-[13px] font-medium text-white transition-all hover:scale-[1.03] hover:brightness-110 active:scale-95',
                )}
              >
                Get started
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            {/* Mobile right controls: Theme toggle + Morphing Menu Pill */}
            <div className="flex items-center gap-1.5 lg:hidden">
              <div className="flex size-8 items-center justify-center rounded-full border border-brand-1/20 bg-brand-soft/60">
                <ThemeToggle />
              </div>
              <button
                type="button"
                aria-label={open ? 'Close navigation' : 'Open navigation'}
                aria-expanded={open}
                onClick={() => setOpen((prev) => !prev)}
                className="btn-sheen bg-brand-gradient shadow-brand flex size-8 items-center justify-center rounded-full text-white transition-transform active:scale-90"
              >
                <MorphMenuIcon open={open} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Vuronix-style left-sliding mobile sidebar drawer */}
      <div
        aria-hidden={!open}
        className={cn(
          'fixed inset-0 z-[60] transition-opacity duration-300 lg:hidden',
          open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
        )}
      >
        <div
          onClick={() => setOpen(false)}
          className="absolute inset-0 bg-background/60 backdrop-blur-sm"
        />
        <aside
          aria-label="Mobile navigation"
          className={cn(
            'glass-card relative flex h-full w-[78vw] max-w-[285px] flex-col border-r border-border/80 shadow-2xl transition-transform duration-300 ease-out',
            open ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          <div className="flex items-center justify-between border-b border-border/80 px-4 py-4">
            <Link href="/" onClick={() => setOpen(false)} className="inline-flex items-center">
              <Logo markClassName="size-8 rounded-full" subtitle={null} />
            </Link>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close navigation"
              className="flex size-8 items-center justify-center rounded-full border border-border/80 bg-muted/60 text-muted-foreground transition-colors hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
            {[...navLinks, { href: '/contact', label: 'Contact us', icon: Mail }].map((item) => {
              const Icon = item.icon;
              const active = isActivePath(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    'group flex items-center gap-3 rounded-2xl border px-3 py-2.5 text-sm font-medium transition-all',
                    active
                      ? 'border-brand-1/25 bg-brand-soft text-brand-1 shadow-xs'
                      : 'border-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                  )}
                >
                  <span
                    className={cn(
                      'flex size-8 shrink-0 items-center justify-center rounded-xl transition-colors',
                      active
                        ? 'bg-brand-gradient text-white shadow-xs'
                        : 'bg-brand-soft/75 text-brand-1',
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="truncate">{item.label}</span>
                  <ArrowRight className="ml-auto size-3.5 opacity-40 transition-transform group-hover:translate-x-0.5" />
                </Link>
              );
            })}
          </nav>

          <div className="space-y-2 border-t border-border/80 p-4">
            <Link
              href="/register"
              onClick={() => setOpen(false)}
              className={cn(
                buttonVariants(),
                'group btn-sheen bg-brand-gradient shadow-brand h-10 w-full rounded-full text-sm font-medium text-white',
              )}
            >
              Create your account
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className={cn(
                buttonVariants({ variant: 'outline' }),
                'h-10 w-full rounded-full hover:border-brand-1/35 hover:bg-accent/60',
              )}
            >
              Sign in
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}
