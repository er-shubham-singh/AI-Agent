import { StyleSheet, Text, View } from 'react-native';
import { Sparkles } from 'lucide-react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';
import type { ChatMessage } from '@/types/chat';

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
    <View style={[styles.row, isUser ? styles.rowUser : styles.rowAssistant]}>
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
          <View
            style={[
              styles.cursor,
              { backgroundColor: isUser ? colors.primaryForeground : colors.brand1 },
            ]}
          />
        ) : null}
      </View>
    </View>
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
  label: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  labelText: { fontSize: 10, fontWeight: '700' },
  text: { fontSize: 15, lineHeight: 21 },
  cursor: { width: 6, height: 6, borderRadius: 3, marginTop: 4 },
});
