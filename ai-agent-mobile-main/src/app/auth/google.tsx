import { useEffect } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { FullScreenLoader } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import { getErrorMessage } from '@/lib/errors';
import { useAuth } from '@/providers/AuthProvider';

/**
 * Fallback route if the OS delivers the Google OAuth callback deep link directly
 * instead of returning through WebBrowser.openAuthSessionAsync.
 */
export default function GoogleAuthCallbackScreen() {
  const router = useRouter();
  const toast = useToast();
  const { signInWithFirebaseToken } = useAuth();
  const params = useLocalSearchParams<{ idToken?: string | string[]; error?: string | string[] }>();

  useEffect(() => {
    const idToken = Array.isArray(params.idToken) ? params.idToken[0] : params.idToken;
    const errorParam = Array.isArray(params.error) ? params.error[0] : params.error;

    if (errorParam) {
      toast.error(errorParam);
      router.replace('/login');
      return;
    }

    if (!idToken) {
      router.replace('/login');
      return;
    }

    void signInWithFirebaseToken(idToken)
      .then((user) => {
        toast.success(`Welcome, ${user.name?.split(' ')[0] || 'back'}`);
        router.replace('/dashboard');
      })
      .catch((err) => {
        toast.error(getErrorMessage(err, 'Google sign-in failed. Please try again.'));
        router.replace('/login');
      });
  }, [params.error, params.idToken, router, signInWithFirebaseToken, toast]);

  return <FullScreenLoader />;
}
