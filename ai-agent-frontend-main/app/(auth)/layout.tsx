import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Lock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { Logo, LogoMark } from '@/components/brand/logo';
import {
  AnimatedActivityIcon,
  AnimatedShieldIcon,
  AnimatedSparklesIcon,
  AnimatedWorkflowIcon,
} from '@/components/landing/animated-icons';
import { Tilt3D } from '@/components/landing/tilt-3d';
import { ThemeToggle } from '@/components/layout/theme-toggle';

const highlights = [
  {
    icon: AnimatedWorkflowIcon,
    title: 'Compose agent playbooks',
    text: 'Chain triage, billing, dispatch, and extraction agents with only the tools they need.',
  },
  {
    icon: AnimatedShieldIcon,
    title: 'Keep the final say',
    text: 'Risky actions pause the run until a person approves or rejects them.',
  },
  {
    icon: AnimatedActivityIcon,
    title: 'See every step',
    text: 'Follow runs live and keep an auditable history of tools, results, and decisions.',
  },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.04fr_0.96fr]">
      {/* Desktop Showcase Panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#0c0a1d] p-10 text-white lg:flex xl:p-12">
        <div aria-hidden className="bg-grid pointer-events-none absolute inset-0 opacity-[0.12]" />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 -left-28 size-[34rem] rounded-full bg-[radial-gradient(circle,var(--brand-1),transparent_65%)] opacity-40 blur-2xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-32 bottom-0 size-[30rem] rounded-full bg-[radial-gradient(circle,var(--brand-3),transparent_65%)] opacity-30 blur-2xl"
        />
        {/* Subtle concentric orbital ring */}
        <div
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2 size-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-white/10"
        />

        <Link
          href="/"
          className="relative flex w-fit items-center gap-2.5 text-lg font-semibold tracking-tight transition-transform hover:scale-[1.02]"
        >
          <LogoMark className="rounded-full" />
          <span>
            Nexora<span className="text-brand-1">.ai</span>
          </span>
        </Link>

        <div className="relative max-w-lg space-y-7">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-3.5 py-1.5 text-xs font-medium text-white/85 backdrop-blur">
            <AnimatedSparklesIcon className="size-3.5 text-brand-3" />
            Supervised automation
          </span>

          <div>
            <h1 className="text-3xl leading-[1.14] font-semibold tracking-[-0.025em] xl:text-4xl">
              Customer support and data extraction,{' '}
              <span className="text-gradient animate-gradient-x">run by AI agents you control</span>.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-white/68 xl:text-base">
              One workspace for the work your team already does: triage, route, extract, and
              resolve. With a person approving every sensitive step.
            </p>
          </div>

          <ul className="space-y-3">
            {highlights.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <Tilt3D intensity={4} className="rounded-2xl">
                  <div className="flex items-start gap-3.5 rounded-2xl border border-white/12 bg-white/[0.05] p-4 backdrop-blur-md transition-colors hover:border-white/25">
                    <span className="depth-3d-md flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/12 text-brand-3 ring-1 ring-white/10">
                      <Icon className="size-4.5" />
                    </span>
                    <div className="depth-3d-sm">
                      <span className="block text-sm font-semibold">{title}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-white/65">
                        {text}
                      </span>
                    </div>
                  </div>
                </Tilt3D>
              </li>
            ))}
          </ul>

          <Tilt3D intensity={4} className="rounded-2xl">
            <div className="rounded-2xl border border-amber-300/25 bg-amber-400/10 p-4 backdrop-blur-md">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-2 text-xs font-semibold text-amber-200">
                  <ShieldAlert className="size-4" />
                  Guardrail in action
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-2 py-0.5 font-mono text-[10px] text-amber-200">
                  <span className="size-1.5 animate-pulse rounded-full bg-amber-300" />
                  RUN-104 paused
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-white/70">
                The billing agent wants to call{' '}
                <span className="font-mono text-white/90">refund_api</span>. The run is paused until
                someone approves.
              </p>
              <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
                <div className="bg-brand-gradient relative h-full w-2/3 overflow-hidden rounded-full">
                  <span
                    aria-hidden
                    className="animate-packet-flow absolute inset-y-0 left-0 w-8 rounded-full bg-white/50"
                  />
                </div>
              </div>
            </div>
          </Tilt3D>
        </div>

        <div className="relative flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-white/60">
          <span className="flex items-center gap-1.5">
            <Lock className="size-3.5" />
            httpOnly sessions
          </span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="size-3.5" />
            Server-enforced roles
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="size-3.5" />
            Full audit trail
          </span>
        </div>
      </aside>

      {/* Form Stage (Mobile + Desktop) */}
      <div className="hero-glow relative flex min-h-screen flex-col bg-background">
        <div
          aria-hidden
          className="bg-grid mask-fade-b pointer-events-none absolute inset-0 -z-10"
        />

        {/* Mobile Floating Pill Header */}
        <header className="sticky top-2 z-30 mx-auto mt-2 w-full max-w-md px-4 lg:hidden">
          <div className="rounded-full bg-gradient-to-r from-brand-1/40 via-brand-2/35 to-brand-3/40 p-[1.5px] shadow-[0_8px_24px_-8px_color-mix(in_oklab,var(--brand-1)_26%,transparent)]">
            <div className="glass flex h-12 items-center justify-between rounded-full px-3.5">
              <Link href="/" className="inline-flex items-center">
                <Logo markClassName="size-8 rounded-full" subtitle={null} />
              </Link>
              <div className="flex items-center gap-1.5">
                <div className="flex size-8 items-center justify-center rounded-full border border-brand-1/20 bg-brand-soft/60">
                  <ThemeToggle />
                </div>
                <Link
                  href="/"
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border/80 bg-card/80 px-3 text-xs font-medium text-foreground transition-colors hover:border-brand-1/35"
                >
                  <ArrowLeft className="size-3.5" />
                  Home
                </Link>
              </div>
            </div>
          </div>
        </header>

        <div className="relative flex flex-1 flex-col items-center justify-center px-4 py-6 sm:p-8">
          <div className="relative w-full max-w-md">
            {/* Desktop top bar */}
            <div className="mb-5 hidden items-center justify-between lg:flex">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-card/75 px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-brand-1/35 hover:text-foreground"
              >
                <ArrowLeft className="size-3.5" />
                Back to home
              </Link>
              <div className="flex size-8 items-center justify-center rounded-full border border-border/80 bg-card/75">
                <ThemeToggle />
              </div>
            </div>

            {/* Compact mobile trust strip */}
            <div className="mb-4 flex items-center justify-between gap-2 rounded-2xl border border-brand-1/20 bg-brand-soft/60 px-3.5 py-2.5 text-[11px] font-medium text-brand-1 lg:hidden">
              <span className="inline-flex items-center gap-2">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-1 opacity-75" />
                  <span className="relative inline-flex size-2 rounded-full bg-brand-1" />
                </span>
                Supervised AI workspace
              </span>
              <span className="text-muted-foreground">RBAC · Audit log</span>
            </div>

            {children}

            <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-[11px] text-muted-foreground">
              <Lock className="size-3 shrink-0 text-brand-1" />
              Protected by role-based access and an auditable run history.
            </p>

            <p className="mt-2.5 text-center text-[11px] text-muted-foreground">
              <Link href="/terms" className="transition-colors hover:text-foreground">
                Terms and conditions
              </Link>
              <span className="mx-1.5 text-muted-foreground/50">·</span>
              <Link href="/privacy" className="transition-colors hover:text-foreground">
                Privacy policy
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
