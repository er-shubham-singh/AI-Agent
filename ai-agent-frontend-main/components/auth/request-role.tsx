'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { VariantProps } from 'class-variance-authority';
import { Check, Clock, ShieldCheck, UserPlus, UsersRound } from 'lucide-react';
import { toast } from 'sonner';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useRoleRequests } from '@/hooks/useRoleRequests';
import { useAuth } from '@/providers/auth-provider';
import { roles, type Role } from '@/types/user';
import { cn } from '@/lib/utils';

const roleHelp: Record<Role, string> = {
  admin: 'Manage people, roles, workflows, and settings.',
  agent: 'Run workflows, approve steps, reassign tickets, upload documents.',
  viewer: 'Read-only access to every screen.',
};

type ButtonOwnProps = {
  label?: string;
  className?: string;
  /** Icon only, for the narrow top bar on phones. */
  iconOnly?: boolean;
};

type RequestRoleButtonProps = ButtonOwnProps & VariantProps<typeof buttonVariants>;

/**
 * "Request a role" — the signed-in person asks for a different role and an
 * admin approves it from Settings → Role requests.
 */
export function RequestRoleButton({
  label = 'Request a role',
  className,
  iconOnly = false,
  variant = 'outline',
  size = 'sm',
}: RequestRoleButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant={iconOnly ? 'ghost' : variant}
        size={iconOnly ? 'icon-sm' : size}
        className={className}
        onClick={() => setOpen(true)}
        data-tour="request-role"
        aria-label={iconOnly ? label : undefined}
        title={iconOnly ? label : undefined}
      >
        <UserPlus className="size-3.5" />
        {!iconOnly && label}
      </Button>
      <RequestRoleDialog open={open} onOpenChange={setOpen} />
    </>
  );
}

/**
 * One entry point for both audiences: non-admins get the request button, admins
 * get a link to the approval list with the pending count.
 */
export function RoleRequestEntry({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const { can } = useAuth();
  const { pendingCount } = useRoleRequests();

  if (can('users:manage')) {
    return (
      <Link
        href="/settings"
        aria-label={
          pendingCount > 0
            ? `${pendingCount} pending role request${pendingCount === 1 ? '' : 's'}`
            : 'Role requests'
        }
        title="Role requests"
        className={cn(
          buttonVariants({ variant: 'ghost', size: compact ? 'icon-sm' : 'sm' }),
          'relative gap-1.5',
          className,
        )}
      >
        <UsersRound className="size-3.5" />
        {!compact && <span className="hidden lg:inline">Role requests</span>}
        {pendingCount > 0 && (
          <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-semibold text-white">
            {pendingCount > 9 ? '9+' : pendingCount}
          </span>
        )}
      </Link>
    );
  }

  return <RequestRoleButton className={className} label="Request role" iconOnly={compact} />;
}

export function RequestRoleDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { user } = useAuth();
  const { pendingFor, submit } = useRoleRequests();
  const pending = pendingFor(user.id);
  const options = roles.filter((role) => role !== user.role);
  const [role, setRole] = useState<Role>(options[0]);
  const [note, setNote] = useState('');

  const send = () => {
    if (pending) {
      toast.info(`You already asked for ${pending.requestedRole} — waiting on an admin.`);
      onOpenChange(false);
      return;
    }
    // The server records who asked, from the session.
    submit({ requestedRole: role, note: note.trim() });
    setNote('');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-brand-soft text-brand-1">
              <ShieldCheck className="size-4" />
            </span>
            Request a role
          </DialogTitle>
          <DialogDescription>
            Tell the admins which role you need. Your current role stays{' '}
            <span className="font-medium text-foreground capitalize">{user.role}</span> until they
            approve it.
          </DialogDescription>
        </DialogHeader>

        {pending ? (
          <div className="rounded-xl border bg-muted/50 p-4 text-center">
            <span className="mx-auto flex size-9 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
              <Clock className="size-4" />
            </span>
            <p className="mt-2 text-sm font-medium">Request pending</p>
            <p className="mt-1 text-xs text-muted-foreground">
              You asked for the{' '}
              <span className="font-medium text-foreground capitalize">{pending.requestedRole}</span>{' '}
              role. An admin approves it from Settings.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => onOpenChange(false)}
            >
              Close
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Role you need</legend>
              <div className="grid gap-2">
                {options.map((option) => {
                  const active = role === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setRole(option)}
                      className={cn(
                        'flex items-start gap-2.5 rounded-lg border p-2.5 text-left transition-colors',
                        active
                          ? 'border-brand-1/50 bg-brand-soft'
                          : 'hover:border-brand-1/30 hover:bg-muted/60',
                      )}
                    >
                      <span
                        className={cn(
                          'mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border',
                          active ? 'border-brand-1 bg-brand-1 text-white' : 'border-input',
                        )}
                      >
                        {active && <Check className="size-3" />}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium capitalize">{option}</span>
                        <span className="block text-xs text-muted-foreground">{roleHelp[option]}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="space-y-2">
              <label htmlFor="role-note" className="text-sm font-medium">
                Note <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <Textarea
                id="role-note"
                rows={2}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Why do you need this role?"
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button
                type="button"
                className="bg-brand-gradient shadow-brand text-white hover:brightness-105"
                onClick={send}
              >
                <UserPlus className="size-3.5" />
                Send request
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
