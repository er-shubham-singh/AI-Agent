'use client';

import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { UserAvatar } from '@/components/profile/user-avatar';
import { Button } from '@/components/ui/button';
import { useRemoveAvatar, useUploadAvatar } from '@/hooks/useProfile';
import { AVATAR_ACCEPT, AVATAR_MAX_BYTES } from '@/lib/validations/profile';
import { useAuth } from '@/providers/auth-provider';

/**
 * The picture of the signed-in user: upload it, replace it or remove it.
 * Without a picture the app shows the initials, exactly as before.
 */
export function AvatarPicker() {
  const { user } = useAuth();
  const upload = useUploadAvatar();
  const remove = useRemoveAvatar();
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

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
    <div className="flex flex-wrap items-center gap-4">
      <UserAvatar
        name={user.name}
        avatarUrl={preview ?? user.avatarUrl}
        size={80}
        className="shadow-brand ring-brand-soft ring-4"
      />

      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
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
              className="text-muted-foreground hover:text-destructive"
              disabled={remove.isPending}
              onClick={() => remove.mutate()}
            >
              <Trash2 className="size-3.5" />
              {remove.isPending ? 'Removing…' : 'Remove'}
            </Button>
          )}
        </div>

        <p className="text-xs text-muted-foreground">
          PNG, JPG or WebP, up to 1 MB. The picture is checked by what the file
          really is, not by its name.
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
