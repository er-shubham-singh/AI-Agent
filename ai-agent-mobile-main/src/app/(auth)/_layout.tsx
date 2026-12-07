import { Redirect, Stack } from 'expo-router';
import { useAuth } from '@/providers/AuthProvider';

/** The screens that are only reachable without a session. */
export default function AuthLayout() {
  const { status } = useAuth();

  if (status === 'authenticated') return <Redirect href="/dashboard" />;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
      <Stack.Screen name="forgot-password" />
      <Stack.Screen name="reset-password" />
    </Stack>
  );
}
