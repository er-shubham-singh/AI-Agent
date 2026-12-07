import { LandingHeader } from '@/components/landing/landing-header';
import { MobileBottomNav } from '@/components/landing/mobile-bottom-nav';
import { SiteFooter } from '@/components/landing/site-footer';

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen pb-24 lg:pb-0">
      <LandingHeader />
      {children}
      <SiteFooter />
      <MobileBottomNav />
    </div>
  );
}
