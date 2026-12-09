import { StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

/**
 * Matches the website's Nexora.ai plum & pink folded-N + sparkle emblem.
 */
export function LogoMark({ size = 36 }: { size?: number }) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.mark,
        {
          width: size,
          height: size,
          borderRadius: radius.full,
          shadowColor: colors.brand1,
        },
      ]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <Defs>
          <LinearGradient id="nexoraRibbon" x1="12" y1="14" x2="52" y2="52" gradientUnits="userSpaceOnUse">
            <Stop offset="0%" stopColor="#ffc7dc" />
            <Stop offset="50%" stopColor="#f04f96" />
            <Stop offset="100%" stopColor="#aa1e8c" />
          </LinearGradient>
          <LinearGradient id="nexoraFold" x1="14" y1="26" x2="26" y2="50" gradientUnits="userSpaceOnUse">
            <Stop offset="0%" stopColor="#6c1260" />
            <Stop offset="100%" stopColor="#d9448e" />
          </LinearGradient>
        </Defs>

        <Rect width="64" height="64" rx="32" fill="#2b0539" />

        {/* Left inner ribbon fold */}
        <Path
          d="M14.5 24.5C14.5 20.5 18.5 18 22 20L24.5 22.5V46.5C24.5 49.5 22 51.5 19.5 51.5C16.5 51.5 14.5 49.2 14.5 46V24.5Z"
          fill="url(#nexoraFold)"
        />
        {/* Right inner fold */}
        <Path
          d="M39 36L49 25.5C50.5 24 52 25.2 52 27.5V42.5C52 46.5 48.2 49.5 44 48L39 43V36Z"
          fill="#8c1670"
        />
        {/* Main folded N ribbon */}
        <Path
          d="M14.5 24.5C14.5 18 21.5 14.2 27.2 18.2L44.2 33.8L47.5 30.2C49.5 28 52 29.4 52 32.4V42.2C52 49.2 44.2 52.8 38.6 48.2L22 33.2C18.5 30.2 14.5 31.8 14.5 35.5V24.5Z"
          fill="url(#nexoraRibbon)"
        />
        {/* Top-right 4-point sparkle */}
        <Path
          d="M44 10.5L45.8 16.2L51.5 18L45.8 19.8L44 25.5L42.2 19.8L36.5 18L42.2 16.2L44 10.5Z"
          fill="#ff4db8"
        />
      </Svg>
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
          Nexora<Text style={{ color: colors.brand1 }}>.ai</Text>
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
    backgroundColor: '#2b0539',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 4,
  },
  logo: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minWidth: 0 },
  text: { minWidth: 0, flexShrink: 1 },
  title: { fontSize: 16, fontWeight: '700', letterSpacing: -0.3 },
  subtitle: { fontSize: 9.5, fontWeight: '600', letterSpacing: 1.4, marginTop: 2 },
});
