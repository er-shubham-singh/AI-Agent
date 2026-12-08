'use client';

import { useEffect, useRef, useState } from 'react';
import { Camera, ImagePlus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { UserAvatar } from '@/components/profile/user-avatar';
import { Button } from '@/components/ui/button';
import { useRemoveAvatar, useUploadAvatar } from '@/hooks/useProfile';
import { AVATAR_ACCEPT, AVATAR_MAX_BYTES } from '@/lib/validations/profile';
import { cn } from '@/lib/utils';
import { useAuth } from '@/providers/auth-provider';

/**
 * The picture of the signed-in user: upload it, replace it or remove it.
 * Mobile-first card layout with direct tap-to-change badge and drag-and-drop.
 */
export function AvatarPicker() {
  const { user } = useAuth();
  const upload = useUploadAvatar();
  const remove = useRemoveAvatar();
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  // The temporary preview is thrown away as soon as the real picture is known.
  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  const hasPicture = Boolean(preview ?? user.avatarUrl);

  function choose(file: File | undefined) {
    if (!file) return;
    // The file is checked again on the server, so this only saves a round trip.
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
        'flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border/80 bg-background/55 p-4 text-center transition-colors sm:flex-row sm:items-center sm:p-5 sm:text-left',
        dragging && 'border-brand-1 bg-brand-soft/40',
      )}
    >
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={upload.isPending}
        aria-label="Choose profile photo"
        className="group relative shrink-0 rounded-full focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <UserAvatar
          name={user.name}
          avatarUrl={preview ?? user.avatarUrl}
          size={84}
          className="shadow-brand ring-brand-soft ring-4"
        />
        <span className="bg-brand-gradient shadow-brand absolute right-0 bottom-0 flex size-7 items-center justify-center rounded-full text-white ring-2 ring-card">
          <Camera className="size-3.5" />
        </span>
      </button>

      <div className="min-w-0 flex-1 space-y-2.5">
        <div>
          <p className="truncate text-base font-semibold text-foreground">{user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 rounded-full px-4"
            disabled={upload.isPending}
            onClick={() => inputRef.current?.click()}
          >
            <ImagePlus className="size-3.5" />
            {upload.isPending
              ? 'Uploading…'
              : hasPicture
                ? 'Change picture'
                : 'Upload picture'}
          </Button>

          {user.avatarUrl && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-9 rounded-full text-muted-foreground hover:text-destructive"
              disabled={remove.isPending}
              onClick={() => remove.mutate()}
            >
              <Trash2 className="size-3.5" />
              {remove.isPending ? 'Removing…' : 'Remove'}
            </Button>
          )}
        </div>

        <p className="text-[11px] leading-relaxed text-muted-foreground">
          PNG, JPG or WebP, up to 1 MB. Tap or drop an image to update.
        </p>

        <input
          ref={inputRef}
          type="file"
          accept={AVATAR_ACCEPT}
          className="hidden"
          aria-label="Profile picture"
          onChange={(event) => {
            choose(event.target.files?.[0]);
            // Lets the same file be picked again after it was removed.
            event.target.value = '';
          }}
        />
      </div>
    </div>
  );
}
