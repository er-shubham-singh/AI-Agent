import type { Metadata } from 'next';
import { CheckCircle2, ShieldAlert, Terminal } from 'lucide-react';
import {
  AnimatedActivityIcon,
  AnimatedGaugeIcon,
  AnimatedOrbitIcon,
  AnimatedShieldIcon,
  AnimatedTimerIcon,
  AnimatedWorkflowIcon,
} from '@/components/landing/animated-icons';
import { CtaBanner } from '@/components/landing/cta-banner';
import { ProductPreview } from '@/components/landing/product-preview';
import { SectionHeading } from '@/components/landing/section-heading';
import { Tilt3D } from '@/components/landing/tilt-3d';
import { workflowSteps } from '@/lib/marketing-data';

export const metadata: Metadata = {
  title: 'How It Works',
  description:
    'See how Nexora.ai takes tickets and documents from intake to human-approved completion.',
};

const stepAnimatedIcons = [
  AnimatedTimerIcon,
  AnimatedWorkflowIcon,
  AnimatedShieldIcon,
  AnimatedActivityIcon,
];

const lifecycleStates = [
  { label: 'Queued & assigned', meta: '0.2s', tone: 'bg-brand-soft text-brand-1' },
  { label: 'Agent tool execution', meta: '1.4s', tone: 'bg-brand-soft text-brand-1' },
  {
    label: 'Human approval pause',
    meta: 'Gated',
    tone: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  },
  {
    label: 'Audited completion',
    meta: 'Saved',
    tone: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  },
];

export default function HowItWorksPage() {
  return (
    <main className="overflow-hidden">
      {/* Balanced 4-Step Connected Pipeline */}
      <section className="hero-glow relative border-b border-border/80">
        <div
          aria-hidden
          className="bg-grid mask-fade-b pointer-events-none absolute inset-0 -z-10"
        />
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
          <SectionHeading
            eyebrow="How it works"
            title="From incoming work to a supervised outcome"
            description="Every workflow run keeps automation legible: see what each agent knows, which tool it invokes, and exactly where a person steps in."
          />

          <ol className="relative mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {workflowSteps.map((step, index) => {
              const StepIcon = stepAnimatedIcons[index] ?? AnimatedWorkflowIcon;
              return (
                <li key={step.title} className="relative flex">
                  <Tilt3D intensity={5} className="h-full w-full rounded-2xl">
                    <div className="glass-card group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-5 sm:p-6">
                      <span
                        aria-hidden
                        className="bg-brand-gradient pointer-events-none absolute inset-x-0 top-0 h-0.5 opacity-65 transition-opacity group-hover:opacity-100"
                      />
                      <div>
                        <div className="depth-3d-md flex items-center justify-between gap-3">
                          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand-1 ring-1 ring-brand-1/25">
                            <StepIcon className="size-5" />
                          </span>
                          <span className="rounded-full border border-brand-1/20 bg-brand-soft/70 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-brand-1">
                            Step 0{index + 1}
                          </span>
                        </div>

                        <h3 className="depth-3d-md mt-4 text-base font-semibold sm:text-lg">
                          {step.title}
                        </h3>
                        <p className="depth-3d-sm mt-2 text-sm leading-relaxed text-muted-foreground">
                          {step.text}
                        </p>
                      </div>

                      <p className="depth-3d-sm mt-5 rounded-xl border border-border/70 bg-muted/45 px-3 py-2.5 text-xs leading-relaxed text-muted-foreground">
                        {step.detail}
                      </p>
                    </div>
                  </Tilt3D>

                  {/* Animated horizontal packet flow connector between cards on desktop */}
                  {index < workflowSteps.length - 1 && (
                    <span
                      aria-hidden
                      className="pointer-events-none absolute top-11 -right-3 z-20 hidden h-1 w-2 overflow-hidden rounded-full bg-brand-1/25 lg:block"
                    >
                      <span className="animate-packet-flow bg-brand-gradient absolute inset-y-0 left-0 w-1.5 rounded-full" />
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Balanced 50/50 Execution Telemetry + Live Run Preview */}
      <section className="section-surface-soft">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="mb-10 text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-brand-1/20 bg-brand-soft/60 px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-brand-1 uppercase">
            <span className="size-1.5 rounded-full bg-brand-1" />
            Approval gate in action
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
            Full visibility before, during, and after every step
          </h2>
        </div>

        <div className="grid gap-6 lg:grid-cols-2 lg:items-center lg:gap-10">
          <div className="space-y-5">
            <Tilt3D intensity={5} className="rounded-2xl">
              <div className="glass-card rounded-2xl p-6">
                <div className="depth-3d-sm flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-9 items-center justify-center rounded-xl bg-brand-soft text-brand-1 ring-1 ring-brand-1/20">
                      <AnimatedGaugeIcon className="size-5" />
                    </span>
                    <div>
                      <h3 className="text-base font-semibold">What every run records</h3>
                      <p className="text-xs text-muted-foreground">
                        Immutable audit trail per execution
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-brand-1/20 bg-brand-soft/70 px-2.5 py-0.5 text-[10px] font-semibold text-brand-1">
                    100% traced
                  </span>
                </div>

                <ul className="depth-3d-sm mt-5 grid gap-2.5 sm:grid-cols-2">
                  {[
                    'Which agent handled each step',
                    'Tool called and exact payload',
                    'Timing, status, and errors',
                    'Who approved or rejected',
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 rounded-xl border border-border/70 bg-background/60 p-3 text-xs font-medium text-muted-foreground"
                    >
                      <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-brand-1" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Tilt3D>

            <Tilt3D intensity={5} className="rounded-2xl">
              <div className="glass-card rounded-2xl p-6">
                <div className="depth-3d-sm flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-9 items-center justify-center rounded-xl bg-brand-soft text-brand-1 ring-1 ring-brand-1/20">
                      <AnimatedOrbitIcon className="size-5" />
                    </span>
                    <div>
                      <h3 className="text-base font-semibold">Execution lifecycle</h3>
                      <p className="text-xs text-muted-foreground">
                        Optimistic concurrency keeps each step single-shot
                      </p>
                    </div>
                  </div>
                  <Terminal className="size-4 text-muted-foreground" />
                </div>

                <div className="depth-3d-sm mt-4 space-y-2.5">
                  {lifecycleStates.map((state, idx) => (
                    <div
                      key={state.label}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-background/60 px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-[11px] font-semibold text-brand-1">
                          0{idx + 1}
                        </span>
                        <span className="text-xs font-medium text-foreground">{state.label}</span>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${state.tone}`}
                      >
                        {state.meta}
                      </span>
                    </div>
                  ))}
                </div>

                <p className="depth-3d-sm mt-4 flex items-center gap-2 rounded-xl border border-amber-500/25 bg-amber-500/5 px-3.5 py-2.5 text-xs text-muted-foreground">
                  <ShieldAlert className="size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  Rejecting an approval gate halts the run cleanly — nothing is sent or refunded.
                </p>
              </div>
            </Tilt3D>
          </div>

          <div>
            <ProductPreview />
          </div>
        </div>
        </div>
      </section>

      <section className="section-surface-plum">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
          <CtaBanner secondaryHref="/security" secondaryLabel="Review security" />
        </div>
      </section>
    </main>
  );
}
