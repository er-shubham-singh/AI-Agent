import { type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { tapImpact } from '@/lib/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
type Size = 'sm' | 'md' | 'lg';

export type ButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
};

export function Button({
  label,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  fullWidth = false,
  disabled,
  onPress,
  style,
  textStyle,
  ...rest
}: ButtonProps) {
  const { colors } = useTheme();
  const scale = useSharedValue(1);

  const isDisabled = disabled || loading;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const palette: Record<Variant, { background: string; border: string; text: string }> = {
    primary: { background: colors.primary, border: colors.primary, text: colors.primaryForeground },
    secondary: {
      background: colors.secondary,
      border: colors.secondary,
      text: colors.secondaryForeground,
    },
    outline: { background: 'transparent', border: colors.border, text: colors.foreground },
    ghost: { background: 'transparent', border: 'transparent', text: colors.mutedForeground },
    destructive: {
      background: colors.destructive,
      border: colors.destructive,
      text: '#ffffff',
    },
  };

  const tone = palette[variant];

  const dimensions: Record<Size, { paddingVertical: number; paddingHorizontal: number; fontSize: number }> = {
    sm: { paddingVertical: 8, paddingHorizontal: spacing.md, fontSize: 13 },
    md: { paddingVertical: 12, paddingHorizontal: spacing.lg, fontSize: 15 },
    lg: { paddingVertical: 15, paddingHorizontal: spacing.xl, fontSize: 16 },
  };

  const dim = dimensions[size];
  const flatStyle = StyleSheet.flatten(style) ?? {};
  const {
    flex,
    flexGrow,
    flexShrink,
    flexBasis,
    alignSelf,
    width,
    minWidth,
    maxWidth,
    ...innerStyle
  } = flatStyle;
  const fillsRow = flex !== undefined || flexGrow !== undefined || fullWidth;

  return (
    <Animated.View
      style={[
        animatedStyle,
        {
          alignSelf: alignSelf ?? (fillsRow ? 'stretch' : 'flex-start'),
          ...(flex !== undefined ? { flex } : null),
          ...(flexGrow !== undefined ? { flexGrow } : null),
          ...(flexShrink !== undefined ? { flexShrink } : null),
          ...(flexBasis !== undefined ? { flexBasis } : null),
          ...(width !== undefined ? { width } : null),
          ...(minWidth !== undefined ? { minWidth } : null),
          ...(maxWidth !== undefined ? { maxWidth } : null),
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !!isDisabled, busy: loading }}
        disabled={isDisabled}
        onPressIn={() => {
          if (!isDisabled) scale.value = withSpring(0.96, { damping: 18, stiffness: 360 });
        }}
        onPressOut={() => {
          scale.value = withSpring(1, { damping: 16, stiffness: 320 });
        }}
        onPress={(e) => {
          tapImpact();
          onPress?.(e);
        }}
        style={[
          styles.base,
          {
            backgroundColor: tone.background,
            borderColor: tone.border,
            paddingVertical: dim.paddingVertical,
            paddingHorizontal: dim.paddingHorizontal,
            opacity: isDisabled ? 0.55 : 1,
          },
          innerStyle,
        ]}
        {...rest}
      >
        {loading ? (
          <ActivityIndicator size="small" color={tone.text} />
        ) : (
          <View style={styles.content}>
            {icon ? <View style={styles.icon}>{icon}</View> : null}
            <Text style={[styles.label, { color: tone.text, fontSize: dim.fontSize }, textStyle]}>
              {label}
            </Text>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  icon: { marginRight: 2 },
  label: { fontWeight: '600', textAlign: 'center' },
});
