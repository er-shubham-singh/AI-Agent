import { Redirect, Stack } from 'expo-router';

import { useAuth } from '@/providers/AuthProvider';
import { ErrorState, FullScreenLoader } from '@/components/ui/States';

/**
 * The screens that need a session but are not tabs: the data extraction, the
 * settings, the profile, the contact form and the legal pages.
 *
 * They live outside the (tabs) group on purpose. In this version of Expo
 * Router a tab declared with `href: null` is hidden, and a hidden tab that
 * gets focused is redirected straight back to the first visible tab, so the
 * screen could never be opened.
 */
export default function ScreensLayout() {
  const { status, refresh } = useAuth();

  if (status === 'loading') return <FullScreenLoader />;
  if (status === 'unauthenticated') return <Redirect href="/login" />;
  if (status === 'error') {
    return (
      <ErrorState
        title="Cannot reach the server"
        message="Check that the backend is running and that the API address in .env is correct."
        onRetry={() => void refresh()}
      />
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="extractions" />
      <Stack.Screen name="chat" />
      <Stack.Screen name="settings" />
      <Stack.Screen name="profile" />
      <Stack.Screen name="contact" />
      <Stack.Screen name="legal" />
    </Stack>
  );
}
