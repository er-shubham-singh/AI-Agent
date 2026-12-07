import { StyleSheet, Text, View } from 'react-native';
import { Bot, Sparkles } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

export function LogoMark({ size = 36 }: { size?: number }) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.mark,
        {
          width: size,
          height: size,
          borderRadius: radius.md,
          backgroundColor: colors.primary,
        },
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Bot size={size * 0.52} color="#ffffff" strokeWidth={2.2} />
      <Sparkles size={size * 0.28} color="#ffffff" style={styles.sparkle} />
    </View>
  );
}

export function Logo({
  subtitle = 'Agent operations cloud',
  size = 36,
}: {
  subtitle?: string | null;
  size?: number;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.logo}>
      <LogoMark size={size} />
      <View style={styles.text}>
        <Text style={[styles.title, { color: colors.foreground }]} numberOfLines={1}>
          AI Agent Platform
        </Text>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]} numberOfLines={1}>
            {subtitle.toUpperCase()}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mark: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  sparkle: { position: 'absolute', top: 1, right: 1 },
  logo: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minWidth: 0 },
  text: { minWidth: 0, gap: 2 },
  title: { fontSize: 15, fontWeight: '700', letterSpacing: -0.2 },
  subtitle: { fontSize: 9, fontWeight: '600', letterSpacing: 1.6 },
});
