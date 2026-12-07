import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  BadgeCheck,
  BookOpen,
  FileSearch,
  Inbox,
  KeyRound,
  Lock,
  MousePointerClick,
  Receipt,
  ScanLine,
  ShieldCheck,
  Users,
  Warehouse,
  Workflow,
} from 'lucide-react';

export const heroProof = ['Human approval gates', 'Role-based access', 'Full audit history'];

export const surfacesData = [
  {
    id: 'inbox',
    category: 'support',
    title: 'Support inbox',
    text: 'Every ticket arrives triaged, prioritised, and routed to the right agent. Filter, search, and reassign without leaving the page.',
    chip: 'Tickets',
    tools: ['ticket_lookup', 'assign_ticket'],
    featured: false,
  },
  {
    id: 'workflows',
    category: 'automation',
    title: 'Agent workflows',
    text: 'Chain agents and tools into repeatable playbooks: triage, billing, dispatch, extraction. Version, pause, and activate them safely.',
    chip: 'Workflows',
    tools: ['workflow_runner', 'prompt_chain'],
    featured: false,
  },
  {
    id: 'approvals',
    category: 'governance',
    title: 'Human approvals',
    text: 'Refunds, emails, and other sensitive actions pause the run. A person reviews the exact tool and payload before anything happens.',
    chip: 'Runs',
    tools: ['refund_api', 'email_sender'],
    featured: true,
  },
  {
    id: 'extraction',
    category: 'extraction',
    title: 'Document extraction',
    text: 'Upload invoices and warehouse documents. Agents pull structured fields with confidence scores you can review before export.',
    chip: 'Extraction',
    tools: ['pdf_reader', 'ocr'],
    featured: false,
  },
] as const;

export const workflowSteps: {
  icon: LucideIcon;
  title: string;
  text: string;
  detail: string;
}[] = [
  {
    icon: MousePointerClick,
    title: 'Connect the work',
    text: 'Tickets, documents, and workflows live in one workspace. Your team starts from a familiar queue instead of another console.',
    detail: 'Inbound tickets and uploaded PDFs/images are indexed automatically with priority and status.',
  },
  {
    icon: Workflow,
    title: 'Compose agents',
    text: 'Give each agent a role, a prompt, and only the tools it needs. Ordered steps make the automation easy to read and change.',
    detail: 'Versioned multi-step playbooks let admins test changes and activate them when ready.',
  },
  {
    icon: ShieldCheck,
    title: 'Approve the risky bits',
    text: 'When a step touches money or customers, the run pauses. Approve or reject with full context, and the decision is written to history.',
    detail: 'Tools like refund_api and email_sender never execute until an authorized agent or admin clicks Approve.',
  },
  {
    icon: Activity,
    title: 'Watch and improve',
    text: 'Follow every run live, review failures, compare success rates, and tune the prompts and tools with evidence.',
    detail: 'Live telemetry tracks duration, tool output, and human sign-off per step.',
  },
];

export interface UseCaseItem {
  id: string;
  category: 'warehouse' | 'billing' | 'extraction' | 'support';
  categoryLabel: string;
  icon: LucideIcon;
  title: string;
  text: string;
  outcome: string;
  chips: string[];
}

export const useCasesData: UseCaseItem[] = [
  {
    id: 'warehouse-support',
    category: 'warehouse',
    categoryLabel: 'Warehouse Ops',
    icon: Warehouse,
    title: 'Warehouse support',
    text: 'Resolve slot booking disputes, reschedule inbound deliveries, and answer capacity questions with a triage agent in front.',
    outcome: 'Cuts slot-dispute resolution time while keeping outbound messages human-approved.',
    chips: ['slot_search', 'assign_ticket', 'email_sender'],
  },
  {
    id: 'billing-refunds',
    category: 'billing',
    categoryLabel: 'Billing & Refunds',
    icon: Receipt,
    title: 'Billing & refunds',
    text: 'Find the invoice, verify the amount, and prepare a refund. The actual refund call waits for a person to approve it.',
    outcome: 'Zero unapproved payouts — finance or support leads inspect the exact amount first.',
    chips: ['invoice_search', 'refund_api', 'ticket_lookup'],
  },
  {
    id: 'document-intake',
    category: 'extraction',
    categoryLabel: 'Document Intake',
    icon: ScanLine,
    title: 'Document intake',
    text: 'Turn purchase orders, invoices, and delivery notes into clean structured data. Review low-confidence fields and export CSV or JSON.',
    outcome: 'Flags low-confidence fields in amber so reviewers check only what matters.',
    chips: ['pdf_reader', 'ocr'],
  },
  {
    id: 'priority-triage',
    category: 'support',
    categoryLabel: 'Support Triage',
    icon: Inbox,
    title: 'Priority ticket routing',
    text: 'Classify incoming support tickets by urgency, attach customer context, and assign the right owner before a person opens the queue.',
    outcome: 'Urgent escalations surface immediately with suggested next steps.',
    chips: ['ticket_lookup', 'assign_ticket'],
  },
  {
    id: 'compliance-review',
    category: 'billing',
    categoryLabel: 'Billing & Refunds',
    icon: ShieldCheck,
    title: 'Supervised customer comms',
    text: 'Draft accurate customer replies grounded in ticket and invoice history, then pause for a quick one-click review before sending.',
    outcome: 'Consistent tone and complete audit history for every outbound message.',
    chips: ['ticket_lookup', 'email_sender'],
  },
  {
    id: 'batch-audit',
    category: 'extraction',
    categoryLabel: 'Document Intake',
    icon: FileSearch,
    title: 'Invoice audit & export',
    text: 'Cross-check extracted totals, dates, and vendor names against support claims, then export clean CSV or JSON datasets.',
    outcome: 'Structured JSON and CSV exports ready for downstream accounting.',
    chips: ['pdf_reader', 'invoice_search'],
  },
];

export const rolesData: {
  role: string;
  icon: LucideIcon;
  text: string;
  tone: string;
  iconTone: string;
  capabilities: string[];
}[] = [
  {
    role: 'Admin',
    icon: KeyRound,
    text: 'Manages people, roles, and workflows. Full access to every surface and setting.',
    tone: 'border-brand-1/25 bg-brand-soft/45',
    iconTone: 'bg-brand-gradient text-white shadow-xs',
    capabilities: ['Manage users & roles', 'Create & edit workflows', 'Approve risky actions'],
  },
  {
    role: 'Agent',
    icon: BadgeCheck,
    text: 'Runs workflows, approves or rejects actions, reassigns tickets, and uploads documents.',
    tone: 'border-border/80 bg-background/70',
    iconTone: 'bg-brand-soft text-brand-1',
    capabilities: ['Run active workflows', 'Approve or reject steps', 'Upload & extract docs'],
  },
  {
    role: 'Viewer',
    icon: BookOpen,
    text: 'Read-only visibility across tickets, workflows, runs, and extraction results.',
    tone: 'border-border/80 bg-muted/35',
    iconTone: 'bg-muted text-muted-foreground',
    capabilities: ['Inspect tickets & runs', 'View extraction outputs', 'Zero write permissions'],
  },
];

export const guardrailsData: {
  icon: LucideIcon;
  title: string;
  text: string;
}[] = [
  {
    icon: ShieldCheck,
    title: 'Approval before action',
    text: 'Any tool that can change customer data stops the run until a person approves or rejects it.',
  },
  {
    icon: Users,
    title: 'Server-enforced roles',
    text: 'Permissions are checked by the API, not only hidden in the interface. Viewers stay read-only.',
  },
  {
    icon: Lock,
    title: 'Secure sessions',
    text: 'Passwords are stored hashed and sessions use httpOnly cookies, so tokens never sit in local storage.',
  },
  {
    icon: Activity,
    title: 'Traceable decisions',
    text: 'Each run records which agent acted, which tool it used, how long it took, and who approved it.',
  },
];

export interface FaqItem {
  category: 'Platform' | 'Access & Roles' | 'Safety & Approvals' | 'Extraction';
  q: string;
  a: string;
}

export const faqsData: FaqItem[] = [
  {
    category: 'Platform',
    q: 'What exactly is this platform?',
    a: 'It is an operations workspace for AI agents. Your team connects support tickets, multi-step agent workflows, human approvals, and document extraction in one place. Instead of a chatbot, you get a supervised process with a queue, a run history, and an audit trail.',
  },
  {
    category: 'Access & Roles',
    q: 'How do I get access?',
    a: 'Create an account from the sign-up page. New accounts are read-only until an administrator assigns a role. Admins can change roles from Settings.',
  },
  {
    category: 'Safety & Approvals',
    q: 'Can the agents act without anyone checking?',
    a: 'Not for sensitive actions. Steps that use tools such as refunds or sending email pause until a person approves or rejects them, and the run history records the decision.',
  },
  {
    category: 'Access & Roles',
    q: 'Who can change workflows?',
    a: 'Only admins create, edit, or delete workflows. Agents can run active workflows. Viewers can inspect results without changing anything.',
  },
  {
    category: 'Extraction',
    q: 'Which files can I upload for extraction?',
    a: 'PDF, PNG, JPG, and CSV files up to 10 MB each. Extracted fields include confidence scores, and low-confidence values are flagged for review.',
  },
  {
    category: 'Safety & Approvals',
    q: 'How is access protected?',
    a: 'Passwords are stored hashed, sessions use httpOnly cookies, and every permission is checked on the server, not only in the interface.',
  },
];
