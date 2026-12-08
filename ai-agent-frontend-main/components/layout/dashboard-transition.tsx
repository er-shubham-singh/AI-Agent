'use client';

import { usePathname } from 'next/navigation';

/**
 * Smooth entrance transition whenever the user signs in or switches
 * between workspace pages (/dashboard, /tickets, /workflows, /runs, etc.).
 */
export function DashboardTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div key={pathname} className="animate-page-enter">
      {children}
    </div>
  );
}
