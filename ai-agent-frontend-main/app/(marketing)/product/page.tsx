import type { Metadata } from 'next';
import {
  AnimatedInboxIcon,
  AnimatedScanIcon,
  AnimatedShieldIcon,
  AnimatedWorkflowIcon,
} from '@/components/landing/animated-icons';
import { CtaBanner } from '@/components/landing/cta-banner';
import { ProductShowcase } from '@/components/landing/product-showcase';
import { SectionHeading } from '@/components/landing/section-heading';
import { Tilt3D } from '@/components/landing/tilt-3d';
import { surfacesData } from '@/lib/marketing-data';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Product',
  description:
    'Explore the Nexora.ai control room: support inbox, multi-agent workflows, human approvals, and document extraction.',
};

const iconMap = {
  inbox: AnimatedInboxIcon,
  workflows: AnimatedWorkflowIcon,
  approvals: AnimatedShieldIcon,
  extraction: AnimatedScanIcon,
};

export default function ProductPage() {
  return (
    <main className="overflow-hidden">
      <section className="hero-glow relative border-b border-border/80">
        <div
          aria-hidden
          className="bg-grid mask-fade-b pointer-events-none absolute inset-0 -z-10"
        />
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
          <SectionHeading
            eyebrow="Product overview"
            title="Four connected surfaces inside one supervised workspace"
            description="Inspect incoming tickets, compose multi-agent playbooks, pause for human approval on sensitive actions, and extract structured document data."
          />

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {surfacesData.map((surface) => {
              const Icon = iconMap[surface.id];
              return (
                <Tilt3D key={surface.id} intensity={6} className="h-full rounded-2xl">
                  <div
                    className={cn(
                      'group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-6 transition-all duration-300',
                      surface.featured
                        ? 'bg-brand-gradient shadow-brand text-white'
                        : 'glass-card hover:border-brand-1/40',
                    )}
                  >
                    <div>
                      <div className="depth-3d-md flex items-start justify-between gap-3">
                        <div>
                          <p
                            className={cn(
                              'text-[11px] font-semibold tracking-[0.14em] uppercase',
                              surface.featured ? 'text-white/80' : 'text-brand-1',
                            )}
                          >
                            {surface.chip}
                          </p>
                          <h3 className="mt-1.5 text-base font-semibold">{surface.title}</h3>
                        </div>
                        <span
                          className={cn(
                            'flex size-11 shrink-0 items-center justify-center rounded-2xl',
                            surface.featured
                              ? 'border border-white/30 bg-white/20 text-white backdrop-blur-md'
                              : 'bg-brand-gradient shadow-brand text-white',
                          )}
                        >
                          <Icon className="size-5" />
                        </span>
                      </div>
                      <p
                        className={cn(
                          'depth-3d-sm mt-4 text-sm leading-relaxed',
                          surface.featured ? 'text-white/90' : 'text-muted-foreground',
                        )}
                      >
                        {surface.text}
                      </p>
                    </div>
                    <div className="depth-3d-sm mt-4 flex flex-wrap gap-1.5 pt-3">
                      {surface.tools.map((tool) => (
                        <span
                          key={tool}
                          className={cn(
                            'rounded-full px-2.5 py-0.5 font-mono text-[10px]',
                            surface.featured
                              ? 'bg-white/20 text-white'
                              : 'border border-border/70 bg-muted/60 text-muted-foreground',
                          )}
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>
                </Tilt3D>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-surface-soft">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="mb-8 text-center">
            <p className="text-xs font-semibold tracking-[0.16em] text-brand-1 uppercase">
              Interactive preview
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              Switch surfaces to inspect live data
            </h2>
          </div>
          <ProductShowcase />
        </div>
      </section>

      <section className="section-surface-plum">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
          <CtaBanner secondaryHref="/use-cases" secondaryLabel="Explore use cases" />
        </div>
      </section>
    </main>
  );
}
