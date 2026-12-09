import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Sparkles } from 'lucide-react-native';
import Animated, {
  cancelAnimation,
  Easing,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';
import type { ChatMessage } from '@/types/chat';

function TypingDot({ delay, color }: { delay: number; color: string }) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 300, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 300, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 240 }),
        ),
        -1,
        false,
      ),
    );
    return () => cancelAnimation(progress);
  }, [delay, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: 0.32 + progress.value * 0.68,
    transform: [
      { translateY: -progress.value * 4 },
      { scale: 0.85 + progress.value * 0.25 },
    ],
  }));

  return <Animated.View style={[styles.dot, { backgroundColor: color }, animatedStyle]} />;
}

/** Animated three-dot bubble shown while the assistant is composing a reply. */
export function TypingBubble({ status }: { status?: string }) {
  const { colors } = useTheme();

  return (
    <Animated.View entering={FadeIn.duration(180)} style={[styles.row, styles.rowAssistant]}>
      <View
        accessibilityRole="text"
        accessibilityLabel={status ? `Assistant is ${status}` : 'Assistant is typing'}
        style={[
          styles.bubble,
          styles.typingBubble,
          {
            backgroundColor: colors.muted,
            borderColor: colors.border,
            borderWidth: StyleSheet.hairlineWidth,
          },
        ]}
      >
        <View style={styles.label}>
          <Sparkles size={11} color={colors.brand1} />
          <Text style={[styles.labelText, { color: colors.brand1 }]}>Assistant</Text>
          {status ? (
            <Text style={[styles.statusText, { color: colors.mutedForeground }]} numberOfLines={1}>
              · {status}
            </Text>
          ) : null}
        </View>

        <View style={styles.dotsRow}>
          <TypingDot delay={0} color={colors.brand1} />
          <TypingDot delay={150} color={colors.brand1} />
          <TypingDot delay={300} color={colors.brand1} />
        </View>
      </View>
    </Animated.View>
  );
}

/** One message in the thread. */
export function ChatBubble({
  message,
  streaming,
}: {
  message: ChatMessage;
  /** True while the answer is still being written. */
  streaming?: boolean;
}) {
  const { colors } = useTheme();
  const isUser = message.role === 'user';

  return (
    <Animated.View
      entering={FadeIn.duration(160)}
      style={[styles.row, isUser ? styles.rowUser : styles.rowAssistant]}
    >
      <View
        style={[
          styles.bubble,
          isUser
            ? { backgroundColor: colors.primary }
            : {
                backgroundColor: colors.muted,
                borderColor: colors.border,
                borderWidth: StyleSheet.hairlineWidth,
              },
        ]}
      >
        {!isUser ? (
          <View style={styles.label}>
            <Sparkles size={11} color={colors.brand1} />
            <Text style={[styles.labelText, { color: colors.brand1 }]}>Assistant</Text>
          </View>
        ) : null}

        <Text style={[styles.text, { color: isUser ? colors.primaryForeground : colors.foreground }]}>
          {message.content}
        </Text>

        {streaming ? (
          <View style={styles.inlineDots}>
            <TypingDot delay={0} color={isUser ? colors.primaryForeground : colors.brand1} />
            <TypingDot delay={150} color={isUser ? colors.primaryForeground : colors.brand1} />
            <TypingDot delay={300} color={isUser ? colors.primaryForeground : colors.brand1} />
          </View>
        ) : null}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', width: '100%' },
  rowUser: { justifyContent: 'flex-end' },
  rowAssistant: { justifyContent: 'flex-start' },
  bubble: {
    maxWidth: '86%',
    borderRadius: radius.xl,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: 4,
  },
  typingBubble: {
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md + 2,
    gap: 6,
  },
  label: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  labelText: { fontSize: 10, fontWeight: '700' },
  statusText: { fontSize: 10, fontStyle: 'italic', flexShrink: 1 },
  text: { fontSize: 15, lineHeight: 21 },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 16,
    paddingHorizontal: 2,
  },
  inlineDots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
    height: 12,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
});
