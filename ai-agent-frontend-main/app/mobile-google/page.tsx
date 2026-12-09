'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { getApp, getApps, initializeApp, type FirebaseOptions } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  getRedirectResult,
  signInWithPopup,
  signInWithRedirect,
} from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import { LogoMark } from '@/components/brand/logo';
import { Button } from '@/components/ui/button';
import { isFirebaseConfigured } from '@/lib/firebase';

const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

const ALLOWED_REDIRECT_PREFIXES = [
  'exp://',
  'exps://',
  'bookmywarehouse://',
  'http://localhost',
  'http://127.0.0.1',
];

function isSafeRedirect(url: string | null): url is string {
  if (!url) return false;
  const lower = url.trim().toLowerCase();
  return ALLOWED_REDIRECT_PREFIXES.some((prefix) => lower.startsWith(prefix));
}

function MobileGoogleContent() {
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get('redirect');
  const redirectUri = isSafeRedirect(rawRedirect) ? rawRedirect.trim() : null;

  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(
    'Tap below to pick your Google account and return to the mobile app.',
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!redirectUri || !isFirebaseConfigured) return;

    const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    const auth = getAuth(app);

    getRedirectResult(auth)
      .then(async (res) => {
        if (!res?.user) return;
        setBusy(true);
        setStatus('Signed in! Returning to the mobile app…');
        const idToken = await res.user.getIdToken();
        const sep = redirectUri.includes('?') ? '&' : '?';
        window.location.replace(`${redirectUri}${sep}idToken=${encodeURIComponent(idToken)}`);
      })
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : 'Google sign-in failed.';
        setError(message);
        setBusy(false);
      });
  }, [redirectUri]);

  async function startGoogleSignIn() {
    if (!redirectUri) {
      setError('Invalid or missing mobile return URL.');
      return;
    }
    if (!isFirebaseConfigured) {
      setError('Firebase is not configured on this server.');
      return;
    }

    setError(null);
    setBusy(true);
    setStatus('Opening Google sign-in…');

    try {
      const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
      const auth = getAuth(app);
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });

      const credential = await signInWithPopup(auth, provider);
      setStatus('Signed in! Returning to the mobile app…');
      const idToken = await credential.user.getIdToken();
      const sep = redirectUri.includes('?') ? '&' : '?';
      window.location.replace(`${redirectUri}${sep}idToken=${encodeURIComponent(idToken)}`);
    } catch (err: unknown) {
      const fbErr = err as { code?: string; message?: string };
      if (
        fbErr?.code === 'auth/popup-blocked' ||
        fbErr?.code === 'auth/operation-not-supported-in-this-environment'
      ) {
        const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
        const auth = getAuth(app);
        const provider = new GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        await signInWithRedirect(auth, provider);
        return;
      }
      if (
        fbErr?.code === 'auth/popup-closed-by-user' ||
        fbErr?.code === 'auth/cancelled-popup-request'
      ) {
        setError('Sign-in was cancelled. Tap below to try again.');
        setBusy(false);
        return;
      }
      setError(fbErr?.message || 'Google sign-in failed. Please try again.');
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="glass-card w-full max-w-sm rounded-3xl border border-border/80 p-7 text-center shadow-xl">
        <div className="mx-auto mb-4 flex w-fit items-center gap-2.5 text-lg font-semibold">
          <LogoMark className="rounded-full" />
          <span>
            Nexora<span className="text-brand-1">.ai</span>
          </span>
        </div>

        <h1 className="text-xl font-semibold tracking-tight">Continue with Google</h1>
        <p className="mt-2 text-sm text-muted-foreground">{status}</p>

        <Button
          type="button"
          onClick={() => void startGoogleSignIn()}
          disabled={busy || !redirectUri}
          className="mt-6 h-11 w-full rounded-full border border-border bg-background text-sm font-semibold text-foreground hover:bg-muted"
          variant="outline"
        >
          {busy ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
          {busy ? 'Connecting to Google…' : 'Continue with Google'}
        </Button>

        {error ? (
          <p role="alert" className="mt-4 rounded-xl bg-destructive/10 px-3 py-2 text-xs text-destructive">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export default function MobileGooglePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <MobileGoogleContent />
    </Suspense>
  );
}
