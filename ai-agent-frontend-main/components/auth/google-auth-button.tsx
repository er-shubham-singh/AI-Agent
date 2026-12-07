'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { isFirebaseConfigured, signInWithFirebaseGoogle } from '@/lib/firebase';
import type { User } from '@/types/user';

function GoogleGlyph() {
  return (
    <svg className="size-4.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.44a5.51 5.51 0 0 1-2.39 3.62v3.01h3.87c2.26-2.08 3.57-5.15 3.57-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3.01c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.96H1.29v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.29 14.27A7.2 7.2 0 0 1 4.91 12c0-.79.14-1.56.38-2.27v-3.1H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.37l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.63l4 3.1C6.23 6.88 8.88 4.77 12 4.77Z"
      />
    </svg>
  );
}

export function GoogleAuthButton({
  dividerLabel = 'or continue with email',
  disabled = false,
}: {
  dividerLabel?: string;
  disabled?: boolean;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    return () => setRedirecting(false);
  }, []);

  const googleLogin = useMutation({
    mutationFn: async () => {
      const idToken = await signInWithFirebaseGoogle();
      const { data } = await api.post<{ user: User }>(
        '/auth/firebase',
        { idToken },
        { timeout: 15_000 },
      );
      return data.user;
    },
    onSuccess: (user) => {
      setRedirecting(true);
      queryClient.setQueryData(['me'], user);
      toast.success(`Welcome, ${user.name.split(' ')[0]}`);
      router.replace('/dashboard');
      setTimeout(() => {
        if (window.location.pathname !== '/dashboard') {
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.assign('/dashboard');
        }
      }, 2500);
    },
    onError: (err: unknown) => {
      const fbErr = err as { code?: string; message?: string };
      const code = fbErr?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return;
      }
      if (code === 'auth/configuration-not-found') {
        toast.error(
          'Firebase Authentication is not enabled yet. Open Firebase Console → Authentication → click "Get started" and enable Google.',
        );
        return;
      }
      if (code === 'auth/operation-not-allowed') {
        toast.error(
          'Google sign-in is disabled in Firebase Console. Enable Google under Authentication → Sign-in method.',
        );
        return;
      }
      if (code === 'auth/unauthorized-domain') {
        toast.error(
          'This domain is not authorized in Firebase Console → Authentication → Settings → Authorized domains.',
        );
        return;
      }
      if (code === 'auth/popup-blocked') {
        toast.error('Google sign-in popup was blocked by your browser. Allow popups and try again.');
        return;
      }
      if (code && fbErr.message) {
        toast.error(fbErr.message);
        return;
      }
      toast.error(getErrorMessage(err, 'Google sign-in failed. Please try again.'));
    },
  });

  const busy = googleLogin.isPending || redirecting || disabled;

  function handleClick() {
    if (!isFirebaseConfigured) {
      toast.error(
        'Firebase Google sign-in is not configured yet. Add NEXT_PUBLIC_FIREBASE_* keys to .env.local and FIREBASE_PROJECT_ID to backend .env.',
      );
      return;
    }
    googleLogin.mutate();
  }

  return (
    <div className="mt-6 space-y-4">
      <Button
        type="button"
        variant="outline"
        disabled={busy}
        onClick={handleClick}
        className="h-11 w-full rounded-full border-border/85 bg-background/80 text-sm font-medium text-foreground shadow-xs transition-all hover:border-brand-1/40 hover:bg-accent/50 active:scale-[0.99]"
      >
        {googleLogin.isPending || redirecting ? (
          <>
            <Loader2 className="size-4 animate-spin text-brand-1" />
            {redirecting ? 'Opening workspace…' : 'Connecting to Google…'}
          </>
        ) : (
          <>
            <GoogleGlyph />
            <span>Continue with Google</span>
          </>
        )}
      </Button>

      <div className="relative flex items-center justify-center">
        <span aria-hidden className="w-full border-t border-border/80" />
        <span className="bg-card px-3 text-[11px] font-medium whitespace-nowrap text-muted-foreground">
          {dividerLabel}
        </span>
        <span aria-hidden className="w-full border-t border-border/80" />
      </div>
    </div>
  );
}
