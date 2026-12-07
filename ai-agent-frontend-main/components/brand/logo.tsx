import Image from 'next/image';
import { cn } from '@/lib/utils';

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'shadow-brand relative inline-flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#2b0539] ring-1 ring-white/15',
        className,
      )}
      aria-hidden
    >
      <Image
        src="/logo-mark.png"
        alt=""
        width={64}
        height={64}
        priority
        className="size-full scale-[1.12] object-cover"
      />
    </span>
  );
}

export function Logo({
  className,
  markClassName,
  subtitle = 'Agent operations cloud',
}: {
  className?: string;
  markClassName?: string;
  subtitle?: string | null;
}) {
  return (
    <span className={cn('flex min-w-0 items-center gap-2.5', className)}>
      <LogoMark className={markClassName} />
      <span className="flex min-w-0 flex-col leading-none">
        <span className="truncate text-[0.9375rem] font-semibold tracking-tight text-foreground">
          Nexora<span className="text-brand-1">.ai</span>
        </span>
        {subtitle && (
          <span className="mt-1 truncate text-[0.625rem] font-medium tracking-[0.14em] text-muted-foreground uppercase">
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
