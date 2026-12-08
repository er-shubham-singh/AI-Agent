'use client';

import { useEffect, useRef, useState } from 'react';
import { Briefcase, ImagePlus, MapPin, Trash2, UploadCloud } from 'lucide-react';
import { toast } from 'sonner';
import { UserAvatar } from '@/components/profile/user-avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useRemoveCover, useUploadCover } from '@/hooks/useProfile';
import { pictureSrc } from '@/lib/avatar';
import { AVATAR_ACCEPT, AVATAR_MAX_BYTES } from '@/lib/validations/profile';
import { cn } from '@/lib/utils';
import { useAuth } from '@/providers/auth-provider';

/**
 * Interactive profile hero preview with drag-and-drop / click cover image upload.
 */
export function CoverBannerPicker() {
  const { user } = useAuth();
  const upload = useUploadCover();
  const remove = useRemoveCover();
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const coverSrc = preview ?? pictureSrc(user.coverUrl);

  function choose(file: File | undefined) {
    if (!file) return;
    if (file.size > AVATAR_MAX_BYTES) {
      toast.error('The picture is too large (1 MB maximum)');
      return;
    }
    if (!AVATAR_ACCEPT.split(',').includes(file.type)) {
      toast.error('Use a PNG, JPG or WebP picture');
      return;
    }
    setPreview(URL.createObjectURL(file));
    upload.mutate(file, {
      onSuccess: () => setPreview(null),
      onError: () => setPreview(null),
    });
  }

  return (
    <Card className="glass-card mb-5 overflow-hidden rounded-2xl">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          choose(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          'relative h-36 w-full overflow-hidden border-b border-border/70 transition-colors sm:h-44',
          dragging && 'ring-2 ring-brand-1 ring-inset',
        )}
      >
        {coverSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverSrc}
            alt="Profile cover banner"
            className="size-full object-cover"
          />
        ) : (
          <div className="bg-brand-soft bg-grid size-full" />
        )}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/85 via-background/20 to-transparent"
        />

        <div className="absolute top-3 right-3 flex flex-wrap gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={upload.isPending}
            onClick={() => inputRef.current?.click()}
            className="glass rounded-full border border-border/80 text-xs shadow-sm"
          >
            {upload.isPending ? (
              <UploadCloud className="size-3.5 animate-pulse" />
            ) : (
              <ImagePlus className="size-3.5" />
            )}
            {upload.isPending
              ? 'Uploading…'
              : coverSrc
                ? 'Change cover image'
                : 'Upload cover image'}
          </Button>
          {user.coverUrl && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={remove.isPending}
              onClick={() => remove.mutate()}
              className="glass rounded-full border border-border/80 text-xs text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="size-3.5" />
              Remove
            </Button>
          )}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept={AVATAR_ACCEPT}
          className="hidden"
          aria-label="Cover image"
          onChange={(event) => {
            choose(event.target.files?.[0]);
            event.target.value = '';
          }}
        />
      </div>

      <div className="relative -mt-10 flex flex-wrap items-end justify-between gap-4 px-5 pb-5 sm:px-6">
        <div className="flex min-w-0 items-end gap-4">
          <UserAvatar
            name={user.name}
            avatarUrl={user.avatarUrl}
            size={80}
            className="shadow-brand shrink-0 ring-4 ring-card"
          />
          <div className="min-w-0 pt-2">
            <h2 className="truncate text-lg font-semibold tracking-tight sm:text-xl">
              {user.name}
            </h2>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-medium text-brand-1 capitalize">
                {user.role}
              </span>
              {user.jobTitle && (
                <span className="inline-flex items-center gap-1">
                  <Briefcase className="size-3" />
                  {user.jobTitle}
                  {user.department ? ` · ${user.department}` : ''}
                </span>
              )}
              {user.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3" />
                  {user.location}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
