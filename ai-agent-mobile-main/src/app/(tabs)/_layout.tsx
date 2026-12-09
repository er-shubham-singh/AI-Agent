import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { StyleSheet, View } from 'react-native';
import { MoreDrawerOverlay } from '@/components/layout/MoreDrawerOverlay';
import { TabBar } from '@/components/layout/TabBar';
import { ErrorState, FullScreenLoader } from '@/components/ui/States';
import { API_URL } from '@/lib/config';
import { useAuth } from '@/providers/AuthProvider';

/**
 * The signed-in part of the app.
 *
 * Every screen inside this group needs a session. The check lives here so a
 * new screen cannot be added without protection.
 */
export default function TabsLayout() {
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

  return (
    <View style={styles.container}>
      <Tabs
        tabBar={(props) => <TabBar {...props} />}
        screenOptions={{
          headerShown: false,
          sceneStyle: { backgroundColor: 'transparent' },
        }}
      >
        <Tabs.Screen name="dashboard" options={{ title: 'Home' }} />
        <Tabs.Screen name="tickets" options={{ title: 'Tickets' }} />
        <Tabs.Screen name="workflows" options={{ title: 'Flows' }} />
        <Tabs.Screen name="runs" options={{ title: 'Runs' }} />
        <Tabs.Screen name="more" options={{ title: 'More' }} />
      </Tabs>
      <MoreDrawerOverlay />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  full: { flex: 1, justifyContent: 'center' },
});
