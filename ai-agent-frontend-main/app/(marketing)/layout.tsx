import { LandingHeader } from '@/components/landing/landing-header';
import { MobileBottomNav } from '@/components/landing/mobile-bottom-nav';
import { SiteFooter } from '@/components/landing/site-footer';

/** The public pages: landing, product, workflows, use cases, security, FAQ, and legal pages. */
export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen pb-24 lg:pb-0">
      <LandingHeader />
      {children}
      <SiteFooter />
      <MobileBottomNav />
    </div>
  );
}
