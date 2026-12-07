import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Compass } from 'lucide-react-native';

import { Button } from '@/components/ui/Button';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/tokens';

export default function NotFoundScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Compass size={36} color={colors.mutedForeground} />
      <Text style={[styles.title, { color: colors.foreground }]}>Page not found</Text>
      <Text style={[styles.body, { color: colors.mutedForeground }]}>
        That screen does not exist, or it moved.
      </Text>
      <Button label="Go to the dashboard" onPress={() => router.replace('/dashboard')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.xl,
  },
  title: { fontSize: 20, fontWeight: '700' },
  body: { fontSize: 14, textAlign: 'center' },
});
