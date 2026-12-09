import { Redirect } from 'expo-router';
import { StyleSheet } from 'react-native';
import { ErrorState, FullScreenLoader } from '@/components/ui/States';
import { API_URL } from '@/lib/config';
import { useAuth } from '@/providers/AuthProvider';

/**
 * The entry point. It sends the user to the login screen or to the app,
 * depending on whether a session was found in the keychain.
 */
export default function Index() {
  const { status, refresh } = useAuth();

  if (status === 'loading') return <FullScreenLoader />;
  if (status === 'unauthenticated') return <Redirect href="/login" />;
  if (status === 'error') {
    return (
      <ErrorState
        title="Cannot reach the server"
        message={`Could not connect to ${API_URL}. Make sure you have internet access and the backend is awake.`}
        onRetry={() => void refresh()}
        style={styles.full}
      />
    );
  }
  return <Redirect href="/dashboard" />;
}

const styles = StyleSheet.create({
  full: { flex: 1, justifyContent: 'center' },
});
