import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { ArrowUp, Square } from 'lucide-react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

/** The box at the bottom of the thread where the question is typed. */
export function ChatComposer({
  onSend,
  onStop,
  busy,
  disabled,
}: {
  onSend: (text: string) => void;
  /** Called when the stop button is pressed while an answer is streaming. */
  onStop?: () => void;
  busy?: boolean;
  disabled?: boolean;
}) {
  const { colors } = useTheme();
  const [value, setValue] = useState('');

  const send = () => {
    const trimmed = value.trim();
    if (!trimmed || busy || disabled) return;
    setValue('');
    onSend(trimmed);
  };

  return (
    <View style={[styles.container, { borderTopColor: colors.border, backgroundColor: colors.card }]}>
      <View
        style={[
          styles.field,
          {
            backgroundColor: colors.background,
            borderColor: colors.input,
          },
        ]}
      >
        <TextInput
          value={value}
          onChangeText={setValue}
          placeholder="Ask about tickets, runs, approvals…"
          placeholderTextColor={colors.mutedForeground}
          multiline
          editable={!disabled}
          accessibilityLabel="Message the assistant"
          style={[styles.input, { color: colors.foreground }]}
        />

        {busy && onStop ? (
          <Pressable
            onPress={onStop}
            accessibilityRole="button"
            accessibilityLabel="Stop the answer"
            style={[styles.button, { borderColor: colors.border }]}
          >
            <Square size={14} color={colors.foreground} fill={colors.foreground} />
          </Pressable>
        ) : (
          <Pressable
            onPress={send}
            disabled={!value.trim() || busy || disabled}
            accessibilityRole="button"
            accessibilityLabel="Send message"
            style={[styles.button, { backgroundColor: colors.primary, opacity: !value.trim() || busy ? 0.5 : 1 }]}
          >
            <ArrowUp size={17} color={colors.primaryForeground} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: 15,
    lineHeight: 20,
    maxHeight: 110,
    minHeight: 24,
    paddingTop: 2,
    paddingBottom: 2,
  },
  button: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});
