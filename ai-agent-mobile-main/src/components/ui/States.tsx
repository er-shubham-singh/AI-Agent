import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { CircleAlert, Inbox, RotateCw } from 'lucide-react-native';
import { AnimatedAgentOrb } from '@/components/ui/AnimatedScene';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';
import { Button } from './Button';

export function EmptyState({
  title,
  description,
  icon,
  action,
}: {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <Animated.View
      entering={FadeInDown.duration(340)}
      style={[styles.container, { borderColor: colors.border, backgroundColor: colors.card }]}
    >
      <View style={[styles.icon, { backgroundColor: colors.brandSoft }]}>
        {icon ?? <Inbox size={22} color={colors.brand1} />}
      </View>
      <Text style={[styles.title, { color: colors.foreground }]}>{title}</Text>
      {description ? (
        <Text style={[styles.description, { color: colors.mutedForeground }]}>{description}</Text>
      ) : null}
      {action}
    </Animated.View>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  style,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  return (
    <Animated.View
      entering={FadeIn.duration(260)}
      style={[
        styles.container,
        { borderColor: colors.border, backgroundColor: colors.card },
        style,
      ]}
    >
      <View style={[styles.icon, { backgroundColor: `${colors.destructive}1f` }]}>
        <CircleAlert size={22} color={colors.destructive} />
      </View>
      <Text style={[styles.title, { color: colors.foreground }]}>{title}</Text>
      {message ? (
        <Text style={[styles.description, { color: colors.mutedForeground }]}>{message}</Text>
      ) : null}
      {onRetry ? (
        <Button
          label="Try again"
          variant="outline"
          size="sm"
          onPress={onRetry}
          icon={<RotateCw size={14} color={colors.foreground} />}
        />
      ) : null}
    </Animated.View>
  );
}

export function FullScreenLoader({ label = 'Syncing workspace…' }: { label?: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.loader, { backgroundColor: colors.background }]}>
      <AnimatedAgentOrb size={92} />
      {label ? <Text style={[styles.loaderLabel, { color: colors.mutedForeground }]}>{label}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.xl,
    borderRadius: radius['2xl'],
    borderWidth: 1,
  },
  icon: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  title: { fontSize: 15, fontWeight: '600', textAlign: 'center' },
  description: { fontSize: 13, textAlign: 'center', lineHeight: 19 },
  loader: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg },
  loaderLabel: { fontSize: 13, fontWeight: '600', letterSpacing: 0.2 },
});
