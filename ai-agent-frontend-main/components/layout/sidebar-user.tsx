'use client';

import Link from 'next/link';
import { LogOut } from 'lucide-react';
import { UserAvatar } from '@/components/profile/user-avatar';
import { useLogout } from '@/hooks/useAuth';
import { useAuth } from '@/providers/auth-provider';

export function SidebarUser() {
  const { user } = useAuth();
  const logout = useLogout();

  return (
    <div className="border-t p-3">
      <div className="flex items-center gap-3 rounded-lg bg-card/70 p-2 ring-1 ring-border/60">
        <Link
          href="/profile"
          aria-label="Open your profile"
          title="Open your profile"
          className="shrink-0 rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <UserAvatar name={user.name} avatarUrl={user.avatarUrl} size={36} />
        </Link>
        <div className="min-w-0 flex-1">
          <Link
            href="/profile"
            className="block truncate rounded text-sm font-medium outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {user.name}
          </Link>
          <p className="truncate text-[11px] text-muted-foreground capitalize">
            {user.role} · {user.email}
          </p>
        </div>
        <button
          type="button"
          aria-label="Sign out"
          title="Sign out"
          disabled={logout.isPending}
          onClick={() => logout.mutate()}
          className="rounded-md p-2 text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50"
        >
          <LogOut className="size-4" />
        </button>
      </div>
    </div>
  );
}
