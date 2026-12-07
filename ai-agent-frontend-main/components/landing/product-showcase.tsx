'use client';

import { useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  Play,
  Sparkles,
  User,
} from 'lucide-react';
import {
  AnimatedBadgeCheckIcon,
  AnimatedInboxIcon,
  AnimatedOrbitIcon,
  AnimatedScanIcon,
  AnimatedShieldIcon,
  AnimatedSparklesIcon,
  AnimatedTimerIcon,
  AnimatedWorkflowIcon,
} from '@/components/landing/animated-icons';
import { PriorityBadge } from '@/components/shared/priority-badge';
import { StatusBadge } from '@/components/shared/status-badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

const tickets = [
  {
    id: 'TCK-4821',
    subject: 'Double charged for warehouse slot booking',
    customer: 'Meridian Logistics',
    status: 'open',
    priority: 'urgent',
    agent: 'Billing Agent',
    time: '2m ago',
  },
  {
    id: 'TCK-4820',
    subject: 'Need to reschedule inbound delivery',
    customer: 'Northline Foods',
    status: 'pending',
    priority: 'high',
    agent: 'Dispatch Agent',
    time: '9m ago',
  },
  {
    id: 'TCK-4819',
    subject: 'Requesting GST invoice for March',
    customer: 'Aster Retail',
    status: 'resolved',
    priority: 'medium',
    agent: 'Triage Agent',
    time: '24m ago',
  },
];

const fields = [
  { label: 'Invoice number', value: 'INV-20841', confidence: 0.98 },
  { label: 'Vendor', value: 'Meridian Logistics Pvt Ltd', confidence: 0.95 },
  { label: 'Invoice date', value: '12 Mar 2026', confidence: 0.91 },
  { label: 'Total amount', value: '₹1,24,500.00', confidence: 0.72 },
];

function WindowChrome({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-2 border-b border-border/80 bg-muted/45 px-4 py-2.5 sm:px-5">
      <div className="flex items-center gap-1.5" aria-hidden>
        <span className="size-2.5 rounded-full bg-foreground/15" />
        <span className="size-2.5 rounded-full bg-foreground/15" />
        <span className="size-2.5 rounded-full bg-foreground/15" />
      </div>
      <span className="ml-1.5 truncate font-mono text-[11px] font-medium text-muted-foreground">
        {title}
      </span>
      <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
        <span className="relative flex size-1.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-75" />
          <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
        </span>
        Live data
      </span>
    </div>
  );
}

function TicketsPanel() {
  return (
    <div>
      <WindowChrome title="Support / Tickets" />
      <div className="space-y-4 p-4 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-base font-semibold tracking-tight">Support inbox</p>
            <p className="text-xs text-muted-foreground">
              Every ticket triaged, prioritised, and routed automatically
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-1/25 bg-brand-soft px-3 py-1 text-[11px] font-semibold text-brand-1">
              <span className="size-1.5 rounded-full bg-brand-1" />
              Open 12
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/10 px-3 py-1 text-[11px] font-semibold text-red-700 dark:text-red-300">
              <span className="size-1.5 rounded-full bg-red-500" />
              Urgent 3
            </span>
          </div>
        </div>

        <div className="space-y-2.5">
          {tickets.map((ticket) => (
            <div
              key={ticket.id}
              className="card-hover group rounded-2xl border border-border/80 bg-background/75 p-3.5 sm:px-4 sm:py-3"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3 sm:items-center">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-1 ring-1 ring-brand-1/15">
                    <AnimatedInboxIcon className="size-4.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm leading-snug font-semibold text-foreground sm:text-[13px]">
                      {ticket.subject}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground">
                      <span className="font-mono font-medium text-foreground/80">{ticket.id}</span>
                      <span>·</span>
                      <span>{ticket.customer}</span>
                      <span>·</span>
                      <span>{ticket.time}</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5 sm:justify-end sm:border-t-0 sm:pt-0">
                  <div className="flex items-center gap-1.5">
                    <PriorityBadge priority={ticket.priority} />
                    <StatusBadge status={ticket.status} />
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-muted/60 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                    <User className="size-3 text-brand-1" />
                    {ticket.agent}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function WorkflowPanel() {
  const agents = [
    { icon: AnimatedSparklesIcon, name: 'Triage', detail: 'Classify & prioritise' },
    { icon: AnimatedBadgeCheckIcon, name: 'Billing', detail: 'Check invoices, refunds' },
    { icon: AnimatedShieldIcon, name: 'Approval', detail: 'Human decision' },
    { icon: AnimatedWorkflowIcon, name: 'Dispatch', detail: 'Assign & notify' },
  ];

  return (
    <div>
      <WindowChrome title="Workflows / Support triage" />
      <div className="space-y-4 p-4 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-base font-semibold tracking-tight">Support triage & dispatch</p>
            <p className="text-xs text-muted-foreground">Active · version 4 · 3 tools connected</p>
          </div>
          <span className="btn-sheen bg-brand-gradient shadow-brand inline-flex h-8 w-fit items-center gap-1.5 rounded-full px-3.5 text-xs font-medium text-white">
            <Play className="size-3" />
            Run workflow
          </span>
        </div>

        <div className="rounded-2xl border border-border/80 bg-background/75 p-4">
          <div className="grid gap-2.5 sm:grid-cols-2 lg:flex lg:items-center lg:gap-2">
            {agents.map((agent, index) => (
              <div key={agent.name} className="flex items-center gap-2 lg:min-w-0 lg:flex-1">
                <div className="card-hover flex w-full items-center gap-3 rounded-xl border border-border/80 bg-card px-3.5 py-3 shadow-xs">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand-1 ring-1 ring-brand-1/15">
                    <agent.icon className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-semibold">{agent.name}</span>
                    <span className="block truncate text-[11px] text-muted-foreground">
                      {agent.detail}
                    </span>
                  </span>
                </div>
                {index < agents.length - 1 && (
                  <div
                    aria-hidden
                    className="relative hidden h-1 w-6 shrink-0 overflow-hidden rounded-full bg-brand-1/20 lg:block"
                  >
                    <span className="animate-packet-flow bg-brand-gradient absolute inset-y-0 left-0 w-3 rounded-full" />
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-1.5 border-t border-border/70 pt-3">
            {['ticket_lookup', 'invoice_search', 'refund_api', 'assign_ticket'].map((tool) => (
              <span
                key={tool}
                className="rounded-full border border-border/80 bg-muted/60 px-2.5 py-0.5 font-mono text-[10px] text-muted-foreground"
              >
                {tool}
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/25 bg-amber-500/5 p-3.5 text-xs">
          <AnimatedShieldIcon className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <p className="leading-relaxed text-muted-foreground">
            <span className="font-semibold text-foreground">Guardrails built in.</span> Tools such
            as refunds and email sending always pause for a person.
          </p>
        </div>
      </div>
    </div>
  );
}

function ApprovalPanel() {
  return (
    <div>
      <WindowChrome title="Agent runs / RUN-104" />
      <div className="space-y-3.5 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-base font-semibold tracking-tight">
              Refund request · Meridian Logistics
            </p>
            <p className="text-xs text-muted-foreground">Started 1m 12s ago · 2 of 3 steps done</p>
          </div>
          <StatusBadge status="waiting_approval" />
        </div>

        <div className="space-y-2.5">
          {[
            {
              title: 'Triage agent',
              text: 'Matched ticket to fee dispute · high priority',
              time: '1.2s',
            },
            {
              title: 'Billing agent',
              text: 'Found invoice INV-20841 and prepared a ₹4,200 refund',
              time: '1.4s',
            },
          ].map((step) => (
            <div
              key={step.title}
              className="flex items-start gap-3 rounded-2xl border border-border/80 bg-background/75 p-3.5"
            >
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold">{step.title}</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                  {step.text}
                </p>
              </div>
              <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
                {step.time}
              </span>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-amber-500/30 bg-background/90 p-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
              <AnimatedShieldIcon className="size-4" />
              Approval required
            </p>
            <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
              refund_api
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Billing agent wants to issue a{' '}
            <span className="font-semibold tabular-nums text-foreground">₹4,200.00</span> refund for
            invoice <span className="font-mono text-[11px] text-foreground">INV-20841</span>. The
            run is paused until you decide.
          </p>
          <div className="mt-3.5 flex items-center gap-2">
            <span className="btn-sheen bg-brand-gradient inline-flex h-8 items-center gap-1.5 rounded-full px-4 text-xs font-semibold text-white shadow-xs">
              <Check className="size-3.5" />
              Approve
            </span>
            <span className="inline-flex h-8 items-center rounded-full border border-border bg-card px-4 text-xs font-medium text-muted-foreground">
              Reject
            </span>
          </div>
        </div>

        <p className="flex items-center gap-2 text-[11px] text-muted-foreground">
          <AnimatedOrbitIcon className="size-4 shrink-0 text-brand-1" />
          Next: Dispatch agent notifies the customer and assigns an owner.
        </p>
      </div>
    </div>
  );
}

function ExtractionPanel() {
  return (
    <div>
      <WindowChrome title="Data extraction / INV-20841.pdf" />
      <div className="space-y-4 p-4 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand-1 ring-1 ring-brand-1/15">
              <AnimatedScanIcon className="size-5" />
            </span>
            <div>
              <p className="text-sm font-semibold">INV-20841.pdf</p>
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <AnimatedTimerIcon className="size-3.5 text-brand-1" />
                Extracted in 6.2s · 9 fields
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border/80 bg-background/75 px-3 text-[11px] font-medium">
              <Download className="size-3" />
              CSV
            </span>
            <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border/80 bg-background/75 px-3 text-[11px] font-medium">
              <Download className="size-3" />
              JSON
            </span>
          </div>
        </div>

        <div className="divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/80 bg-background/75">
          {fields.map((field) => {
            const pct = Math.round(field.confidence * 100);
            const low = field.confidence < 0.8;
            return (
              <div
                key={field.label}
                className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:gap-4"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] text-muted-foreground">{field.label}</p>
                  <p className="truncate text-xs font-semibold text-foreground sm:text-sm">
                    {field.value}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted sm:w-28 sm:flex-none">
                    <div
                      className={cn(
                        'h-full rounded-full',
                        low ? 'bg-amber-500' : 'bg-emerald-500',
                      )}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span
                    className={cn(
                      'w-10 text-right font-mono text-[11px] font-semibold tabular-nums',
                      low
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-emerald-600 dark:text-emerald-400',
                    )}
                  >
                    {pct}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <p className="flex items-center gap-2 rounded-2xl border border-border/70 bg-muted/50 px-3.5 py-2.5 text-[11px] text-muted-foreground">
          <Sparkles className="size-3.5 shrink-0 text-amber-500" />
          Low-confidence fields are flagged in amber for review before export.
        </p>
      </div>
    </div>
  );
}

const tabs = [
  { value: 'tickets', label: 'Tickets', icon: AnimatedInboxIcon, panel: <TicketsPanel /> },
  { value: 'workflows', label: 'Workflows', icon: AnimatedWorkflowIcon, panel: <WorkflowPanel /> },
  { value: 'approvals', label: 'Approvals', icon: AnimatedShieldIcon, panel: <ApprovalPanel /> },
  { value: 'extractions', label: 'Extraction', icon: AnimatedScanIcon, panel: <ExtractionPanel /> },
];

export function ProductShowcase() {
  const [value, setValue] = useState('tickets');

  return (
    <Tabs
      value={value}
      onValueChange={(next) => setValue(String(next))}
      className="glass-card relative gap-0 overflow-hidden rounded-3xl shadow-xl"
    >
      <span
        aria-hidden
        className="bg-brand-gradient pointer-events-none absolute inset-x-0 top-0 h-0.5 opacity-80"
      />
      <div className="flex flex-col gap-3 border-b border-border/80 bg-muted/35 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <TabsList className="grid w-full grid-cols-2 gap-1.5 rounded-2xl bg-background/85 p-1.5 group-data-horizontal/tabs:h-auto sm:inline-flex sm:w-auto sm:flex-wrap sm:rounded-full sm:p-1">
          {tabs.map((tab) => {
            const active = value === tab.value;
            return (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className={cn(
                  'h-9 gap-2 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all sm:h-8 sm:rounded-full sm:text-sm',
                  'data-active:bg-transparent dark:data-active:border-transparent dark:data-active:bg-transparent',
                  active
                    ? 'bg-brand-gradient shadow-brand !text-white'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <tab.icon className="size-4" />
                <span>{tab.label}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>
        <span className="hidden items-center gap-1.5 text-xs font-medium text-muted-foreground md:flex">
          <ArrowRight className="size-3.5 text-brand-1" />
          One workspace, four connected surfaces
        </span>
      </div>

      {tabs.map((tab) => (
        <TabsContent key={tab.value} value={tab.value} className="mt-0">
          {tab.panel}
        </TabsContent>
      ))}
    </Tabs>
  );
}
