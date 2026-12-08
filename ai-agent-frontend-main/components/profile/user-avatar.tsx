'use client';

import Image from 'next/image';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { initialsOf, pictureSrc } from '@/lib/avatar';

type Props = {
  name: string;
  avatarUrl?: string | null;
  className?: string;
  size?: number;
};

/**
 * The picture of a user, or their initials when they have not uploaded one.
 * The picture is loaded from the API with the session cookie, so it is never
 * optimised by the Next image proxy.
 */
export function UserAvatar({ name, avatarUrl, className, size = 40 }: Props) {
  const src = pictureSrc(avatarUrl);
  // The picture that failed to load. A new picture is shown even when the old
  // one was broken, because the failed one is remembered by its url.
  const [failed, setFailed] = useState<string | null>(null);

  if (!src || failed === src) {
    return (
      <span
        aria-hidden
        className={cn(
          'bg-brand-gradient flex shrink-0 items-center justify-center rounded-full font-semibold text-white',
          className,
        )}
        style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size / 3)) }}
      >
        {initialsOf(name)}
      </span>
    );
  }

  return (
    <Image
      src={src}
      alt=""
      width={size}
      height={size}
      unoptimized
      referrerPolicy="no-referrer"
      onError={() => setFailed(src)}
      className={cn('shrink-0 rounded-full object-cover', className)}
    />
  );
}
