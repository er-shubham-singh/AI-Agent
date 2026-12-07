import {
  Check,
  CheckCircle2,
  CreditCard,
  ShieldAlert,
  Ticket,
  UserCheck,
} from 'lucide-react';
import {
  AnimatedCpuIcon,
  AnimatedShieldIcon,
  AnimatedTimerIcon,
} from '@/components/landing/animated-icons';
import { Tilt3D } from '@/components/landing/tilt-3d';
import { StatusBadge } from '@/components/shared/status-badge';

const steps = [
  {
    icon: Ticket,
    agent: 'Triage agent',
    detail: 'Classified as billing / refund request · high priority',
    meta: '1.2s · ticket_lookup',
    state: 'done' as const,
  },
  {
    icon: CreditCard,
    agent: 'Billing agent',
    detail: 'Prepared refund_api call for invoice INV-20841',
    meta: 'Awaiting human approval',
    state: 'approval' as const,
  },
  {
    icon: UserCheck,
    agent: 'Dispatch agent',
    detail: 'Notify customer and assign ticket owner',
    meta: 'Queued',
    state: 'pending' as const,
  },
];

export function ProductPreview() {
  return (
    <div className="relative">
      <div
        aria-hidden
        className="animate-pulse-soft pointer-events-none absolute -inset-6 -z-10 rounded-[2.5rem] bg-[radial-gradient(65%_60%_at_35%_15%,color-mix(in_oklab,var(--brand-1)_22%,transparent),transparent_72%)] blur-2xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-4 -bottom-6 -z-10 size-44 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--brand-3)_22%,transparent),transparent_70%)] blur-2xl"
      />

      <div className="mb-3 hidden justify-end sm:flex">
        <span className="animate-float-1 glass-card inline-flex items-center gap-2 rounded-full border border-brand-1/25 px-3.5 py-1.5 text-[11px] font-semibold text-brand-1 shadow-sm">
          <AnimatedShieldIcon className="size-4" />
          Human in the loop
        </span>
      </div>

      <Tilt3D intensity={4} className="rounded-2xl">
        <div
          role="img"
          aria-label="Preview of a workflow run paused for human approval"
          className="glass-card overflow-hidden rounded-2xl shadow-[0_28px_64px_-28px_rgb(12_8_24/0.5)]"
        >
          <div className="flex items-center gap-2 border-b border-border/80 bg-muted/40 px-4 py-2.5">
            <span className="size-2.5 rounded-full bg-foreground/15" />
            <span className="size-2.5 rounded-full bg-foreground/15" />
            <span className="size-2.5 rounded-full bg-foreground/15" />
            <span className="ml-2 flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
              <AnimatedCpuIcon className="size-4 text-brand-1" />
              Agent runs / RUN-104
            </span>
            <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
              </span>
              Live
            </span>
          </div>

          <div className="space-y-4 p-5 sm:p-6">
            <div className="depth-3d-sm flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[15px] font-semibold tracking-tight">Support ticket triage</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Started 42s ago · 3 agents · 1 approval gate
                </p>
              </div>
              <StatusBadge status="waiting_approval" />
            </div>

            <div className="depth-3d-sm">
              <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-muted-foreground">
                <span>Step 2 of 3</span>
                <span className="tabular-nums text-foreground">67%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                <div className="bg-brand-gradient relative h-full w-2/3 overflow-hidden rounded-full">
                  <span
                    aria-hidden
                    className="animate-packet-flow absolute inset-y-0 left-0 w-10 rounded-full bg-white/45 blur-[1px]"
                  />
                </div>
              </div>
            </div>

            <ol className="pt-1">
              {steps.map((step, index) => {
                const Icon = step.icon;
                const isLast = index === steps.length - 1;
                return (
                  <li key={step.agent} className="flex gap-3.5">
                    <div className="flex flex-col items-center">
                      <span
                        className={
                          step.state === 'done'
                            ? 'flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : step.state === 'approval'
                              ? 'flex size-7 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 ring-4 ring-amber-500/10 dark:text-amber-400'
                              : 'flex size-7 shrink-0 items-center justify-center rounded-full border border-border bg-muted/70 text-muted-foreground'
                        }
                      >
                        {step.state === 'done' ? (
                          <CheckCircle2 className="size-3.5" />
                        ) : step.state === 'approval' ? (
                          <ShieldAlert className="size-3.5" />
                        ) : (
                          <AnimatedTimerIcon className="size-3.5" />
                        )}
                      </span>
                      {!isLast && (
                        <span
                          aria-hidden
                          className={
                            step.state === 'done'
                              ? 'relative my-1.5 w-[2px] flex-1 overflow-hidden rounded-full bg-emerald-500/30'
                              : 'my-1.5 w-[1.5px] flex-1 bg-border'
                          }
                        >
                          {step.state === 'done' && (
                            <span className="animate-packet-flow-y absolute inset-x-0 top-0 h-4 rounded-full bg-emerald-400" />
                          )}
                        </span>
                      )}
                    </div>

                    <div className={isLast ? 'min-w-0 flex-1 pb-0.5' : 'min-w-0 flex-1 pb-4'}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <Icon className="size-3.5 text-muted-foreground" />
                          <p className="text-sm font-medium text-foreground">{step.agent}</p>
                        </div>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {step.meta}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                        {step.detail}
                      </p>

                      {step.state === 'approval' && (
                        <div className="depth-3d-md mt-3 rounded-xl border border-amber-500/30 bg-background/85 p-3.5 shadow-sm dark:bg-background/55">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-300">
                              <ShieldAlert className="size-3.5 shrink-0 animate-pulse" />
                              Approval required
                            </span>
                            <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                              refund_api
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                            Issue refund of{' '}
                            <span className="font-medium tabular-nums text-foreground">
                              ₹4,200.00
                            </span>{' '}
                            for invoice{' '}
                            <span className="font-mono text-[11px] text-foreground">INV-20841</span>.
                          </p>
                          <div className="mt-3 flex items-center gap-2">
                            <span className="btn-sheen bg-brand-gradient inline-flex h-7 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-white shadow-xs">
                              <Check className="size-3" />
                              Approve
                            </span>
                            <span className="inline-flex h-7 items-center rounded-lg border border-border bg-card px-3 text-xs font-medium text-muted-foreground">
                              Reject
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="flex items-center justify-between border-t border-border/80 pt-3 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                Every decision is audited
              </span>
              <span className="tabular-nums">3 tools connected</span>
            </div>
          </div>
        </div>
      </Tilt3D>

      <div className="animate-float-2 glass-card mt-3 hidden items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-xs shadow-sm sm:flex">
        <span className="flex items-center gap-2 font-medium text-foreground">
          <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
          Approved by Priya
        </span>
        <span className="text-[11px] text-muted-foreground">Audit log saved · 12:04</span>
      </div>
    </div>
  );
}
