import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

export type BadgeTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

/** One place that decides which status gets which colour. */
const statusTone: Record<string, BadgeTone> = {
  // tickets
  open: 'info',
  pending: 'warning',
  escalated: 'danger',
  resolved: 'success',
  closed: 'neutral',
  // runs & steps
  running: 'info',
  waiting_approval: 'warning',
  completed: 'success',
  failed: 'danger',
  cancelled: 'neutral',
  // workflows
  draft: 'neutral',
  active: 'success',
  paused: 'warning',
  // extractions
  queued: 'warning',
  processing: 'info',
  // role requests
  approved: 'success',
  rejected: 'danger',
};

const toneColors: Record<BadgeTone, { light: string; dark: string }> = {
  neutral: { light: '#f6eaeb', dark: '#2a1d1f' },
  info: { light: '#dbeafe', dark: '#1e293b' },
  success: { light: '#dcfce7', dark: '#14321f' },
  warning: { light: '#fef3c7', dark: '#3a2c10' },
  danger: { light: '#fee2e2', dark: '#3d1618' },
};

const toneText: Record<BadgeTone, { light: string; dark: string }> = {
  neutral: { light: '#6b5c5d', dark: '#a69798' },
  info: { light: '#1d4ed8', dark: '#93c5fd' },
  success: { light: '#15803d', dark: '#86efac' },
  warning: { light: '#b45309', dark: '#fcd34d' },
  danger: { light: '#b91c1c', dark: '#fca5a5' },
};

export function StatusBadge({ status }: { status: string }) {
  const { isDark } = useTheme();
  const key = status.toLowerCase();
  const tone = statusTone[key] ?? 'neutral';
  const label = key.replace(/_/g, ' ');

  return (
    <View style={[styles.badge, { backgroundColor: toneColors[tone][isDark ? 'dark' : 'light'] }]}>
      <View style={[styles.dot, { backgroundColor: toneText[tone][isDark ? 'dark' : 'light'] }]} />
      <Text
        style={[
          styles.text,
          { color: toneText[tone][isDark ? 'dark' : 'light'] },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const priorityTone: Record<string, BadgeTone> = {
  low: 'neutral',
  medium: 'info',
  high: 'warning',
  urgent: 'danger',
};

export function PriorityBadge({ priority }: { priority: string }) {
  const { isDark } = useTheme();
  const key = priority.toLowerCase();
  const tone = priorityTone[key] ?? 'neutral';

  return (
    <View style={[styles.badge, { backgroundColor: toneColors[tone][isDark ? 'dark' : 'light'] }]}>
      <View style={[styles.dot, { backgroundColor: toneText[tone][isDark ? 'dark' : 'light'] }]} />
      <Text style={[styles.text, { color: toneText[tone][isDark ? 'dark' : 'light'] }]}>{key}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
    alignSelf: 'flex-start',
  },
  dot: { width: 6, height: 6, borderRadius: radius.full },
  text: { fontSize: 11, fontWeight: '600', letterSpacing: 0.2, textTransform: 'capitalize' },
});
