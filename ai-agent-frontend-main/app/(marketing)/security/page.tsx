import type { Metadata } from 'next';
import { Check } from 'lucide-react';
import {
  AnimatedActivityIcon,
  AnimatedBadgeCheckIcon,
  AnimatedBookIcon,
  AnimatedKeyIcon,
  AnimatedLockIcon,
  AnimatedShieldIcon,
  AnimatedUsersIcon,
} from '@/components/landing/animated-icons';
import { CtaBanner } from '@/components/landing/cta-banner';
import { SectionHeading } from '@/components/landing/section-heading';
import { Tilt3D } from '@/components/landing/tilt-3d';
import { guardrailsData, rolesData } from '@/lib/marketing-data';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Security & Roles',
  description:
    'Learn how Nexora.ai enforces approval gates, server-side role permissions, httpOnly sessions, and full audit trails.',
};

const guardrailIcons = [
  AnimatedShieldIcon,
  AnimatedUsersIcon,
  AnimatedLockIcon,
  AnimatedActivityIcon,
];

const roleIcons = {
  Admin: AnimatedKeyIcon,
  Agent: AnimatedBadgeCheckIcon,
  Viewer: AnimatedBookIcon,
} as const;

export default function SecurityPage() {
  return (
    <main className="overflow-hidden">
      <section className="hero-glow relative border-b border-border/80">
        <div
          aria-hidden
          className="bg-grid mask-fade-b pointer-events-none absolute inset-0 -z-10"
        />
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
          <SectionHeading
            eyebrow="Control by design"
            title="Autonomy where it helps. Oversight where it matters."
            description="The point is not to remove your team. It is to give them leverage without giving up the final say."
          />

          <div className="mt-12 grid gap-10 lg:grid-cols-2 lg:items-start lg:gap-12">
            <div className="grid gap-4 sm:grid-cols-2">
              {guardrailsData.map((item, idx) => {
                const GuardIcon = guardrailIcons[idx] ?? AnimatedShieldIcon;
                return (
                  <Tilt3D key={item.title} intensity={6} className="h-full rounded-2xl">
                    <div className="glass-card group relative h-full overflow-hidden rounded-2xl p-5">
                      <span
                        aria-hidden
                        className="bg-brand-gradient pointer-events-none absolute inset-x-0 top-0 h-0.5 opacity-60 transition-opacity group-hover:opacity-100"
                      />
                      <span className="flex size-10 items-center justify-center rounded-xl bg-brand-soft text-brand-1 ring-1 ring-brand-1/20">
                        <GuardIcon className="size-4.5" />
                      </span>
                      <h3 className="depth-3d-sm mt-3.5 text-base font-semibold">{item.title}</h3>
                      <p className="depth-3d-sm mt-1.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                        {item.text}
                      </p>
                    </div>
                  </Tilt3D>
                );
              })}
            </div>

            <Tilt3D intensity={4} className="rounded-2xl">
              <div className="glass-card rounded-2xl p-6 shadow-md">
                <div className="depth-3d-sm flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-base font-semibold">Roles at a glance</p>
                    <p className="text-xs text-muted-foreground">
                      Give each person only what they need
                    </p>
                  </div>
                  <span className="rounded-full border border-brand-1/20 bg-brand-soft px-2.5 py-1 text-[11px] font-medium text-brand-1">
                    Admin configurable
                  </span>
                </div>

                <div className="depth-3d-md mt-5 space-y-3">
                  {rolesData.map((role) => {
                    const RoleIcon =
                      roleIcons[role.role as keyof typeof roleIcons] ?? role.icon;
                    return (
                    <div
                      key={role.role}
                      className={cn('card-hover group rounded-xl border p-4', role.tone)}
                    >
                      <div className="flex items-start gap-3.5">
                        <span
                          className={cn(
                            'flex size-9 shrink-0 items-center justify-center rounded-lg',
                            role.iconTone,
                          )}
                        >
                          <RoleIcon className="size-4.5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold">{role.role}</p>
                          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                            {role.text}
                          </p>
                          <ul className="mt-2.5 flex flex-wrap gap-1.5">
                            {role.capabilities.map((cap) => (
                              <li
                                key={cap}
                                className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-background/70 px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
                              >
                                <Check className="size-2.5 text-brand-1" />
                                {cap}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                    );
                  })}
                </div>

                <div className="depth-3d-sm mt-5 flex items-center gap-2 rounded-xl border border-border/70 bg-muted/50 p-3 text-xs text-muted-foreground">
                  <AnimatedLockIcon className="size-4 shrink-0 text-brand-1" />
                  New sign-ups start read-only and need a role from an administrator.
                </div>
              </div>
            </Tilt3D>
          </div>
        </div>
      </section>

      <section className="section-surface-soft">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
          <CtaBanner secondaryHref="/faq" secondaryLabel="Read common questions" />
        </div>
      </section>
    </main>
  );
}
