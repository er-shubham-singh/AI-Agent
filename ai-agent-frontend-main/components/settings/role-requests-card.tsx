'use client';

import { useState } from 'react';
import { Check, Clock, Inbox, UserRoundCheck, X } from 'lucide-react';
import { toast } from 'sonner';
import { StatusBadge, statusTextClass } from '@/components/shared/status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useRoleRequests, type RoleRequest } from '@/hooks/useRoleRequests';

function timestamp(iso: string) {
  return new Date(iso).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

/**
 * Admin side of the role-request flow: approve or reject what people asked for.
 * The server applies the role on approval, so approving it is one request.
 */
export function RoleRequestsCard() {
  const { requests, resolve } = useRoleRequests();
  const [busyId, setBusyId] = useState<string | null>(null);

  const approve = (request: RoleRequest) => {
    setBusyId(request.id);
    // The change is only announced once the server has confirmed it. When it
    // fails, the mutation shows the error instead.
    resolve(request.id, 'approved', {
      onSuccess: () => toast.success(`${request.name} is now ${request.requestedRole}.`),
      onSettled: () => setBusyId(null),
    });
  };

  const reject = (request: RoleRequest) => {
    setBusyId(request.id);
    resolve(request.id, 'rejected', {
      onSuccess: () => toast.success(`Role request from ${request.name} rejected.`),
      onSettled: () => setBusyId(null),
    });
  };

  const pendingCount = requests.filter((request) => request.status === 'pending').length;

  return (
    <Card className="mb-5">
      <CardHeader>
        <div className="flex items-center gap-2">
          <span className="flex size-8 items-center justify-center rounded-lg bg-brand-soft text-brand-1">
            <UserRoundCheck className="size-4" />
          </span>
          <div className="min-w-0">
            <CardTitle className="flex items-center gap-2">
              Role requests
              {pendingCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 text-[11px] font-semibold text-white">
                  {pendingCount}
                </span>
              )}
            </CardTitle>
            <CardDescription>
              People ask for a role here; approve it and the change applies immediately.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {requests.length === 0 ? (
          <div className="flex flex-col items-center gap-1.5 rounded-lg border border-dashed py-8 text-center">
            <Inbox className="size-6 text-muted-foreground" />
            <p className="text-sm font-medium">No role requests yet</p>
            <p className="max-w-sm text-xs text-muted-foreground">
              Requests sent from the “Request role” button show up here for approval.
            </p>
          </div>
        ) : (
          <ul className="space-y-2">
            {requests.map((request) => {
              const busy = busyId === request.id;
              return (
                <li
                  key={request.id}
                  className="rounded-lg border bg-card p-3 ring-1 ring-foreground/5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-1 items-start gap-2.5">
                      <span className="bg-brand-soft text-brand-1 flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold">
                        {initials(request.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{request.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{request.email}</p>
                        <p className="mt-1 text-xs">
                          <span className="capitalize text-muted-foreground">
                            {request.currentRole}
                          </span>
                          <span className="mx-1.5 text-muted-foreground/60">→</span>
                          <span className="font-medium capitalize">{request.requestedRole}</span>
                        </p>
                        {request.note && (
                          <p className="mt-1.5 rounded-md bg-muted/60 px-2 py-1 text-xs text-muted-foreground">
                            {request.note}
                          </p>
                        )}
                        <p className="mt-1.5 flex items-center gap-1 text-[11px] text-muted-foreground/80">
                          <Clock className="size-3" />
                          {timestamp(request.createdAt)}
                          {request.resolvedBy && request.resolvedAt && (
                            <>
                              {' · '}
                              <span className={statusTextClass(request.status)}>
                                {request.status}
                              </span>
                              {' by '}
                              {request.resolvedBy}
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <StatusBadge status={request.status} />
                      {request.status === 'pending' && (
                        <div className="flex gap-1.5">
                          <Button
                            size="xs"
                            disabled={busy}
                            onClick={() => approve(request)}
                            className="bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-600"
                          >
                            <Check className="size-3" />
                            {busy ? 'Approving…' : 'Approve'}
                          </Button>
                          <Button
                            size="xs"
                            variant="outline"
                            disabled={busy}
                            onClick={() => reject(request)}
                            className="text-destructive hover:bg-destructive/10"
                          >
                            <X className="size-3" />
                            Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
