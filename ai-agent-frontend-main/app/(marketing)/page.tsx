import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
} from 'lucide-react';
import {
  AnimatedCpuIcon,
  AnimatedInboxIcon,
  AnimatedLayersIcon,
  AnimatedOrbitIcon,
  AnimatedScanIcon,
  AnimatedShieldIcon,
  AnimatedSparklesIcon,
  AnimatedTimerIcon,
  AnimatedWorkflowIcon,
} from '@/components/landing/animated-icons';
import { CtaBanner } from '@/components/landing/cta-banner';
import { ProductPreview } from '@/components/landing/product-preview';
import { QueryBox } from '@/components/landing/query-box';
import { SectionHeading } from '@/components/landing/section-heading';
import { Tilt3D } from '@/components/landing/tilt-3d';
import { buttonVariants } from '@/components/ui/button';
import { heroProof, surfacesData } from '@/lib/marketing-data';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Nexora.ai | Customer support and data extraction, run by AI agents',
  description:
    'Build multi-agent workflows that triage support tickets and extract data from documents, with a person approving every risky step.',
};

const heroStats = [
  { value: '4', label: 'Connected surfaces', icon: AnimatedLayersIcon },
  { value: '3', label: 'Role levels', icon: AnimatedCpuIcon },
  { value: '100%', label: 'Decisions audited', icon: AnimatedShieldIcon },
];

const marqueeItems = [
  { label: 'Support triage', tag: 'Tickets', href: '/product', icon: AnimatedInboxIcon },
  { label: 'Agent playbooks', tag: 'Workflows', href: '/how-it-works', icon: AnimatedWorkflowIcon },
  { label: 'Human approval gates', tag: 'Safety', href: '/security', icon: AnimatedShieldIcon },
  { label: 'Invoice extraction', tag: 'OCR + PDF', href: '/use-cases', icon: AnimatedScanIcon },
  { label: 'ticket_lookup', tag: 'Tool', href: '/use-cases', icon: AnimatedCpuIcon },
  { label: 'refund_api', tag: 'Approval', href: '/security', icon: AnimatedShieldIcon },
  { label: 'slot_search', tag: 'Warehouse', href: '/use-cases', icon: AnimatedOrbitIcon },
  { label: 'Audit trail', tag: 'Live runs', href: '/how-it-works', icon: AnimatedTimerIcon },
];

const surfaceIconMap = {
  inbox: AnimatedInboxIcon,
  workflows: AnimatedWorkflowIcon,
  approvals: AnimatedShieldIcon,
  extraction: AnimatedScanIcon,
};

const exploreCards = [
  {
    href: '/how-it-works',
    eyebrow: '01 · Execution',
    title: 'How a supervised run works',
    description: 'Follow the 4-step pipeline from ticket intake to human-approved completion.',
    icon: AnimatedWorkflowIcon,
  },
  {
    href: '/use-cases',
    eyebrow: '02 · Playbooks',
    title: 'Explore operations use cases',
    description: 'Filter real playbooks across warehouse ops, billing refunds, and document intake.',
    icon: AnimatedSparklesIcon,
  },
  {
    href: '/security',
    eyebrow: '03 · Governance',
    title: 'Roles & security guardrails',
    description: 'Server-enforced permissions, httpOnly sessions, and full audit trails.',
    icon: AnimatedShieldIcon,
  },
];

export default function LandingPage() {
  return (
    <main className="overflow-hidden">
      {/* Hero */}
      <section className="hero-glow relative">
        <div
          aria-hidden
          className="bg-grid mask-fade-b pointer-events-none absolute inset-0 -z-10"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2 -z-10 hidden h-[460px] w-[780px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand-1/12 xl:block"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2 -z-10 hidden h-[580px] w-[1120px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-brand-3/15 xl:block"
        />

        <div className="mx-auto max-w-7xl px-4 pt-10 pb-10 sm:px-6 sm:pt-14 lg:pt-16">
          <div className="grid items-center gap-12 lg:grid-cols-[1.04fr_0.96fr] lg:gap-12 xl:gap-16">
            <div className="animate-fade-up">
              <p className="glass-card inline-flex items-center gap-2.5 rounded-full border border-brand-1/25 px-3.5 py-1.5 text-xs font-semibold text-brand-1 shadow-xs">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand-1 opacity-75" />
                  <span className="relative inline-flex size-2 rounded-full bg-brand-1" />
                </span>
                AI agents with human oversight
              </p>

              <h1 className="mt-5 text-3xl leading-[1.1] font-semibold tracking-[-0.03em] text-balance sm:text-5xl lg:text-[3.45rem] lg:leading-[1.07]">
                Customer operations,{' '}
                <span className="text-gradient animate-gradient-x">run by agents you can trust</span>.
              </h1>

              <p className="mt-5 max-w-[34rem] text-base leading-[1.65] text-muted-foreground sm:text-[1.0625rem]">
                Nexora.ai is a workspace for teams that want automation without losing control.
                Triage support tickets, extract data from documents, and chain agents into workflows
                — with a person approving every risky step.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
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
                  href="/how-it-works"
                  className={cn(
                    buttonVariants({ variant: 'outline', size: 'lg' }),
                    'glass-card h-11 rounded-full px-6 text-sm font-medium transition-all hover:-translate-y-0.5 hover:border-brand-1/40 hover:bg-accent/60 active:scale-95',
                  )}
                >
                  See how a run works
                </Link>
              </div>

              <ul className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                {heroProof.map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <Check className="size-3.5 shrink-0 text-brand-1" />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-8 grid max-w-xl grid-cols-3 gap-2.5 sm:gap-3">
                {heroStats.map((stat) => (
                  <Tilt3D key={stat.label} intensity={7} className="h-full rounded-2xl">
                    <div className="nn-stat-card glass-card group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-3 sm:p-4">
                      <span
                        aria-hidden
                        className="bg-brand-gradient pointer-events-none absolute inset-x-0 top-0 h-0.5 opacity-75 transition-opacity group-hover:opacity-100"
                      />
                      <div className="depth-3d-md flex items-center justify-between gap-2">
                        <p className="text-lg font-semibold tracking-tight tabular-nums whitespace-nowrap sm:text-2xl">
                          {stat.value}
                        </p>
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-1 ring-1 ring-brand-1/20 sm:size-8">
                          <stat.icon className="size-3.5 sm:size-4" />
                        </span>
                      </div>
                      <p className="depth-3d-sm mt-2 text-[11px] leading-snug text-muted-foreground sm:text-xs">
                        {stat.label}
                      </p>
                    </div>
                  </Tilt3D>
                ))}
              </div>
            </div>

            <div className="animate-fade-up delay-200">
              <ProductPreview />
            </div>
          </div>

          {/* Capabilities in Motion marquee */}
          <div className="mt-12 border-t border-border/75 pt-6 sm:mt-14">
            <p className="mb-3.5 text-center text-[11px] font-semibold tracking-[0.18em] text-brand-1 uppercase">
              Capabilities in Motion
            </p>
            <div className="marquee-mask relative w-full overflow-hidden py-1">
              <div className="animate-marquee items-center gap-3.5">
                {[...marqueeItems, ...marqueeItems].map((item, idx) => (
                  <Link
                    key={`${item.label}-${idx}`}
                    href={item.href}
                    className="glass-card inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-xs font-medium whitespace-nowrap text-foreground transition-all hover:scale-105 hover:border-brand-1/45"
                  >
                    <span className="flex size-6 items-center justify-center rounded-full bg-brand-soft text-brand-1">
                      <item.icon className="size-3.5" />
                    </span>
                    <span>{item.label}</span>
                    <span className="rounded-full border border-brand-1/20 bg-brand-soft/70 px-2 py-0.5 text-[10px] font-medium text-brand-1">
                      {item.tag}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Capabilities Bento */}
      <section className="section-surface-soft">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
          <SectionHeading
            eyebrow="Featured capabilities"
            title="One control room for AI agents that do real work"
            description="A queue for incoming tickets, a builder for agent playbooks, a live run viewer, and human approval wherever a mistake would be expensive."
          />

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {surfacesData.map((surface) => {
              const Icon = surfaceIconMap[surface.id];
              return (
                <Tilt3D key={surface.id} intensity={6} className="h-full rounded-2xl">
                  <Link
                    href="/product"
                    className={cn(
                      'group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-6 transition-all duration-300',
                      surface.featured
                        ? 'bg-brand-gradient shadow-brand text-white'
                        : 'glass-card hover:border-brand-1/40',
                    )}
                  >
                    {!surface.featured && (
                      <span
                        aria-hidden
                        className="pointer-events-none absolute -top-16 -right-16 size-36 rounded-full bg-brand-soft opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
                      />
                    )}
                    <div className="depth-3d-md flex items-start justify-between gap-3">
                      <div>
                        <p
                          className={cn(
                            'text-[11px] font-semibold tracking-[0.14em] uppercase',
                            surface.featured ? 'text-white/80' : 'text-brand-1',
                          )}
                        >
                          {surface.chip}
                        </p>
                        <h3 className="mt-1.5 text-base font-semibold">{surface.title}</h3>
                      </div>
                      <span
                        className={cn(
                          'flex size-11 shrink-0 items-center justify-center rounded-2xl',
                          surface.featured
                            ? 'border border-white/30 bg-white/20 text-white backdrop-blur-md'
                            : 'bg-brand-gradient shadow-brand text-white',
                        )}
                      >
                        <Icon className="size-5" />
                      </span>
                    </div>
                    <p
                      className={cn(
                        'depth-3d-sm mt-4 text-sm leading-relaxed',
                        surface.featured ? 'text-white/90' : 'text-muted-foreground',
                      )}
                    >
                      {surface.text}
                    </p>
                  </Link>
                </Tilt3D>
              );
            })}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/product"
              className={cn(
                buttonVariants({ size: 'lg' }),
                'group btn-sheen bg-brand-gradient shadow-brand h-11 rounded-full px-7 text-sm font-medium text-white transition-all hover:-translate-y-0.5 hover:brightness-110 active:scale-95',
              )}
            >
              Explore interactive product demo
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Deep-dive navigation cards */}
      <section className="border-t border-border/80 bg-background">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <SectionHeading
          eyebrow="Explore the platform"
          title="Every surface has its own dedicated walkthrough"
          description="Jump straight to the workflow pipeline, filterable operations playbooks, or role-based security architecture."
        />

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {exploreCards.map((card) => (
            <Tilt3D key={card.href} intensity={6} className="h-full rounded-2xl">
              <Link
                href={card.href}
                className="glass-card group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-6 transition-all hover:border-brand-1/40"
              >
                <span
                  aria-hidden
                  className="bg-brand-gradient pointer-events-none absolute inset-x-0 top-0 h-0.5 opacity-60 transition-opacity group-hover:opacity-100"
                />
                <div>
                  <div className="depth-3d-md flex items-center justify-between gap-3">
                    <span className="text-[11px] font-semibold tracking-[0.14em] text-brand-1 uppercase">
                      {card.eyebrow}
                    </span>
                    <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand-1 ring-1 ring-brand-1/20">
                      <card.icon className="size-5" />
                    </span>
                  </div>
                  <h3 className="depth-3d-md mt-4 text-lg font-semibold group-hover:text-brand-1 transition-colors">
                    {card.title}
                  </h3>
                  <p className="depth-3d-sm mt-2 text-sm leading-relaxed text-muted-foreground">
                    {card.description}
                  </p>
                </div>
                <span className="depth-3d-sm mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-1">
                  Open page
                  <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </Link>
            </Tilt3D>
          ))}
        </div>
        </div>
      </section>

      {/* Final CTA + Query */}
      <section className="section-surface-plum">
        <div className="mx-auto max-w-7xl space-y-6 px-4 py-14 sm:px-6 sm:py-20">
          <CtaBanner />
          <QueryBox />
        </div>
      </section>
    </main>
  );
}
