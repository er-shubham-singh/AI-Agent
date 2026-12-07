import { cn } from '@/lib/utils';

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: string;
  align?: 'center' | 'left';
}) {
  return (
    <div className={cn('max-w-2xl', align === 'center' ? 'mx-auto text-center' : 'text-left')}>
      {eyebrow && (
        <p className="inline-flex items-center gap-2 rounded-full border border-brand-1/20 bg-brand-soft/60 px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-brand-1 uppercase">
          <span className="size-1.5 rounded-full bg-brand-1" />
          {eyebrow}
        </p>
      )}
      <h2 className="mt-3 text-2xl font-semibold tracking-[-0.025em] text-balance sm:text-3xl lg:text-[2.35rem] lg:leading-[1.14]">
        {title}
      </h2>
      {description && (
        <p className="mt-3.5 text-base leading-relaxed text-muted-foreground">{description}</p>
      )}
    </div>
  );
}
