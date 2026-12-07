import type { Metadata } from 'next';
import { AnimatedLayersIcon } from '@/components/landing/animated-icons';
import { CtaBanner } from '@/components/landing/cta-banner';
import { SectionHeading } from '@/components/landing/section-heading';
import { UseCasesExplorer } from '@/components/landing/use-cases-explorer';

export const metadata: Metadata = {
  title: 'Use Cases',
  description:
    'Filter AI agent playbooks across warehouse support, billing refunds, ticket triage, and document extraction.',
};

export default function UseCasesPage() {
  return (
    <main className="overflow-hidden">
      <section className="hero-glow relative border-b border-border/80">
        <div
          aria-hidden
          className="bg-grid mask-fade-b pointer-events-none absolute inset-0 -z-10"
        />
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
          <SectionHeading
            eyebrow="Use cases"
            title="Built for warehouse, billing, and support operations"
            description="Search playbooks or open the Filters drawer to filter by operations area and agent tool."
          />

          <div className="mt-10">
            <UseCasesExplorer />
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-2 text-center text-sm text-muted-foreground">
            <AnimatedLayersIcon className="size-4 text-brand-1" />
            Not seeing your process? Compose a custom workflow from any mix of agents and tools.
          </div>
        </div>
      </section>

      <section className="section-surface-soft">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
          <CtaBanner secondaryHref="/product" secondaryLabel="Explore product" />
        </div>
      </section>
    </main>
  );
}
