import { DashboardTransition } from '@/components/layout/dashboard-transition';
import { MobileBottomBar } from '@/components/layout/mobile-bottom-bar';
import { Sidebar } from '@/components/layout/sidebar';
import { Topbar } from '@/components/layout/topbar';
import { AuthProvider } from '@/providers/auth-provider';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      {/* h-dvh tracks the *visible* viewport: with h-screen (100vh) a mobile
          browser's collapsing URL bar leaves the body scrollable, which lets the
          whole app — top bar included — slide off the screen on scroll. */}
      <div className="flex h-dvh overflow-hidden bg-background">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />
          <main className="hero-glow relative flex-1 overflow-y-auto">
            <div
              aria-hidden
              className="bg-grid mask-fade-b pointer-events-none absolute inset-x-0 top-0 h-80 opacity-45"
            />
            {/* pb-36 keeps page actions and pagination clear of the mobile bottom bar
                and floating assistant button on small viewports. */}
            <div className="relative p-4 pb-36 md:p-6 md:pb-24">
              <DashboardTransition>{children}</DashboardTransition>
            </div>
          </main>
          <MobileBottomBar />
        </div>
      </div>
    </AuthProvider>
  );
}
