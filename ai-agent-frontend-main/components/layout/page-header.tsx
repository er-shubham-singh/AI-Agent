import type { LucideIcon } from 'lucide-react';
import {
  AnimatedActivityIcon,
  AnimatedCpuIcon,
  AnimatedInboxIcon,
  AnimatedKeyIcon,
  AnimatedScanIcon,
  AnimatedShieldIcon,
  AnimatedUsersIcon,
  AnimatedWorkflowIcon,
} from '@/components/landing/animated-icons';

const pageIconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Tickets: AnimatedInboxIcon,
  'Support tickets': AnimatedInboxIcon,
  Workflows: AnimatedWorkflowIcon,
  'Agent runs': AnimatedActivityIcon,
  'Data extraction': AnimatedScanIcon,
  'AI assistant': AnimatedCpuIcon,
  'Your profile': AnimatedUsersIcon,
  Settings: AnimatedKeyIcon,
  Security: AnimatedShieldIcon,
};

export function PageHeader({
  title,
  description,
  actions,
  icon: Icon,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  icon?: LucideIcon;
}) {
  const AnimatedIcon = pageIconMap[title] ?? Icon;

  return (
    <div className="glass-card mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4 sm:px-5 sm:py-4">
      <div className="flex min-w-0 items-center gap-3.5">
        {AnimatedIcon && (
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand-1 ring-1 ring-brand-1/20">
            <AnimatedIcon className="size-5" />
          </span>
        )}
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{title}</h1>
          {description && (
            <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">{description}</p>
          )}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
