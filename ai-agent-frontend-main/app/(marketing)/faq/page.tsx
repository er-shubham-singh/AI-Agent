import type { Metadata } from 'next';
import { FaqExplorer } from '@/components/landing/faq-explorer';
import { QueryBox } from '@/components/landing/query-box';
import { SectionHeading } from '@/components/landing/section-heading';

export const metadata: Metadata = {
  title: 'FAQ',
  description:
    'Common questions about access, approval gates, roles, security, and document extraction.',
};

export default function FaqPage() {
  return (
    <main className="overflow-hidden">
      <section className="hero-glow relative border-b border-border/80">
        <div
          aria-hidden
          className="bg-grid mask-fade-b pointer-events-none absolute inset-0 -z-10"
        />
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
          <SectionHeading
            eyebrow="FAQ"
            title="Common questions"
            description="Filter by topic or search for answers about access, safety gates, and what the platform does."
          />

          <div className="mt-10">
            <FaqExplorer />
          </div>
        </div>
      </section>

      <section className="section-surface-soft">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
          <QueryBox />
        </div>
      </section>
    </main>
  );
}
