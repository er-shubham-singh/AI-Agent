import { Sidebar } from '@/components/layout/sidebar';
import { Topbar } from '@/components/layout/topbar';
import { AuthProvider } from '@/providers/auth-provider';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      {/* h-dvh tracks the *visible* viewport: with h-screen (100vh) a mobile
          browser's collapsing URL bar leaves the body scrollable, which lets the
          whole app — top bar included — slide off the screen on scroll. */}
      <div className="flex h-dvh overflow-hidden">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />
          <main className="relative flex-1 overflow-y-auto">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-linear-to-b from-brand-soft to-transparent opacity-50"
            />
            {/* pb-28 keeps the table's pagination row clear of the floating
                assistant button, which sits in the bottom-right corner. */}
            <div className="relative p-4 pb-28 md:p-6 md:pb-24">{children}</div>
          </main>
        </div>
      </div>
    </AuthProvider>
  );
}
