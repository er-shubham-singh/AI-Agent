import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import {
  AnimatedActivityIcon,
  AnimatedGaugeIcon,
  AnimatedGridIcon,
  AnimatedInboxIcon,
  AnimatedWorkflowIcon,
} from '@/components/ui/AnimatedIcons';
import { useRuns } from '@/hooks/useRun';
import { tapSelection } from '@/lib/haptics';
import { useUiStore } from '@/lib/ui-store';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

const labels: Record<string, string> = {
  dashboard: 'Home',
  tickets: 'Tickets',
  workflows: 'Flows',
  runs: 'Runs',
  more: 'More',
};

/**
 * Native app bottom navigation bar:
 * - Circular active icon background
 * - Animated 2x2 grid icon for More
 * - Clicking any bottom option works even while More is open
 */
export function TabBar({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const { colors } = useTheme();
  const { data: runs } = useRuns();
  const pendingApprovals = runs?.filter((r) => r.status === 'waiting_approval').length ?? 0;

  const moreOpen = useUiStore((s) => s.moreOpen);
  const setMoreOpen = useUiStore((s) => s.setMoreOpen);
  const toggleMore = useUiStore((s) => s.toggleMore);
  const setTabBarHeight = useUiStore((s) => s.setTabBarHeight);

  return (
    <View
      onLayout={(e) => setTabBarHeight(e.nativeEvent.layout.height)}
      style={[
        styles.bar,
        {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          paddingBottom: Math.max(insets.bottom, spacing.sm),
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const isMore = route.name === 'more';
        const focused = isMore ? moreOpen : state.index === index && !moreOpen;
        const label = labels[route.name] ?? route.name;
        const iconColor = focused ? colors.primaryForeground : colors.mutedForeground;

        const onPress = () => {
          tapSelection();
          if (isMore) {
            toggleMore();
            return;
          }
          if (moreOpen) setMoreOpen(false);
          const event = emitter.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (state.index !== index && !event.defaultPrevented) {
            navigateToTab(route.key);
          }
        };

        const renderIcon = () => {
          if (route.name === 'dashboard') {
            return <AnimatedGaugeIcon size={18} color={iconColor} />;
          }
          if (route.name === 'tickets') {
            return <AnimatedInboxIcon size={18} color={iconColor} />;
          }
          if (route.name === 'workflows') {
            return <AnimatedWorkflowIcon size={18} color={iconColor} />;
          }
          if (route.name === 'runs') {
            return <AnimatedActivityIcon size={18} color={iconColor} />;
          }
          return <AnimatedGridIcon size={18} color={iconColor} />;
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            style={({ pressed }) => [styles.item, pressed && styles.itemPressed]}
          >
            <View style={[styles.circleWrap, focused && { backgroundColor: colors.primary }]}>
              {renderIcon()}
              {route.name === 'runs' && pendingApprovals > 0 ? (
                <View
                  style={[
                    styles.badge,
                    { backgroundColor: colors.chart3, borderColor: colors.card },
                  ]}
                >
                  <Text style={styles.badgeText}>
                    {pendingApprovals > 9 ? '9+' : pendingApprovals}
                  </Text>
                </View>
              ) : null}
            </View>
            <Text
              style={[
                styles.label,
                {
                  color: focused ? colors.brand1 : colors.mutedForeground,
                  fontWeight: focused ? '700' : '600',
                },
              ]}
              numberOfLines={1}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 8,
    paddingHorizontal: spacing.sm,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 10,
  },
  item: { flex: 1, alignItems: 'center', gap: 3 },
  itemPressed: { transform: [{ scale: 0.92 }] },
  circleWrap: {
    width: 38,
    height: 38,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -3,
    minWidth: 16,
    height: 16,
    borderRadius: 999,
    borderWidth: 1.5,
    paddingHorizontal: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: '#ffffff', fontSize: 9, fontWeight: '700' },
  label: { fontSize: 10.5 },
});
