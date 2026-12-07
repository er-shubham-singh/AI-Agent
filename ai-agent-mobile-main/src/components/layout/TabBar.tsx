import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { LayoutDashboard, Ticket, Workflow, Activity, Ellipsis } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

const icons: Record<string, typeof LayoutDashboard> = {
  dashboard: LayoutDashboard,
  tickets: Ticket,
  workflows: Workflow,
  runs: Activity,
  more: Ellipsis,
};

const labels: Record<string, string> = {
  dashboard: 'Home',
  tickets: 'Tickets',
  workflows: 'Flows',
  runs: 'Runs',
  more: 'More',
};

/**
 * A custom tab bar.
 *
 * The default one cannot be styled closely enough to the web app, and a
 * hand-rolled one keeps the icons and labels aligned the way the design
 * wants them.
 */
export function TabBar({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const { colors } = useTheme();

  return (
    <View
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
        const focused = state.index === index;
        const Icon = icons[route.name] ?? LayoutDashboard;
        const label = labels[route.name] ?? route.name;

        const onPress = () => {
          const event = emitter.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!focused && !event.defaultPrevented) {
            navigateToTab(route.key);
          }
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            style={styles.item}
          >
            <View style={[styles.iconWrap, focused && { backgroundColor: colors.accent }]}>
              <Icon
                size={19}
                color={focused ? colors.accentForeground : colors.mutedForeground}
                strokeWidth={focused ? 2.4 : 2}
              />
            </View>
            <Text
              style={[
                styles.label,
                { color: focused ? colors.accentForeground : colors.mutedForeground },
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
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  item: { flex: 1, alignItems: 'center', gap: 3 },
  iconWrap: {
    width: 46,
    height: 28,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 10, fontWeight: '600' },
});
