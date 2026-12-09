import { useEffect, useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArrowUp, Square } from 'lucide-react-native';

import { tapImpact, tapSelection } from '@/lib/haptics';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

/** The box at the bottom of the thread where the question is typed. */
export function ChatComposer({
  onSend,
  onStop,
  busy,
  disabled,
  onFocusInput,
}: {
  onSend: (text: string) => void;
  /** Called when the stop button is pressed while an answer is streaming. */
  onStop?: () => void;
  busy?: boolean;
  disabled?: boolean;
  /** Called when the input receives focus so the thread can scroll to the latest message. */
  onFocusInput?: () => void;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, () => setKeyboardOpen(true));
    const hideSub = Keyboard.addListener(hideEvent, () => setKeyboardOpen(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const canSend = Boolean(value.trim()) && !busy && !disabled;

  const send = () => {
    const trimmed = value.trim();
    if (!trimmed || busy || disabled) return;
    tapImpact('light');
    setValue('');
    onSend(trimmed);
  };

  const handleStop = () => {
    tapSelection();
    onStop?.();
  };

  const bottomPadding = keyboardOpen ? spacing.sm : Math.max(insets.bottom, spacing.sm);

  return (
    <View
      style={[
        styles.container,
        {
          borderTopColor: colors.border,
          backgroundColor: colors.card,
          paddingBottom: bottomPadding,
        },
      ]}
    >
      <View style={styles.row}>
        <View
          style={[
            styles.inputShell,
            {
              backgroundColor: colors.background,
              borderColor: focused ? colors.primary : colors.input,
            },
          ]}
        >
          <TextInput
            value={value}
            onChangeText={setValue}
            onFocus={() => {
              setFocused(true);
              onFocusInput?.();
            }}
            onBlur={() => setFocused(false)}
            placeholder="Ask about tickets, runs, approvals…"
            placeholderTextColor={colors.mutedForeground}
            multiline
            editable={!disabled}
            accessibilityLabel="Message the assistant"
            style={[styles.input, { color: colors.foreground }]}
          />
        </View>

        {busy && onStop ? (
          <Pressable
            onPress={handleStop}
            accessibilityRole="button"
            accessibilityLabel="Stop the answer"
            style={({ pressed }) => [
              styles.actionButton,
              {
                backgroundColor: colors.muted,
                borderColor: colors.border,
                opacity: pressed ? 0.8 : 1,
                transform: [{ scale: pressed ? 0.94 : 1 }],
              },
            ]}
          >
            <Square size={15} color={colors.foreground} fill={colors.foreground} />
          </Pressable>
        ) : (
          <Pressable
            onPress={send}
            disabled={!canSend}
            accessibilityRole="button"
            accessibilityLabel="Send message"
            style={({ pressed }) => [
              styles.actionButton,
              {
                backgroundColor: canSend ? colors.primary : colors.muted,
                borderColor: canSend ? colors.primary : colors.border,
                opacity: pressed ? 0.85 : 1,
                transform: [{ scale: pressed ? 0.94 : 1 }],
              },
            ]}
          >
            <ArrowUp
              size={20}
              strokeWidth={2.5}
              color={canSend ? colors.primaryForeground : colors.mutedForeground}
              style={styles.sendArrow}
            />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.sm + 2,
    paddingTop: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  inputShell: {
    flex: 1,
    borderRadius: radius['2xl'],
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    minHeight: 46,
    justifyContent: 'center',
  },
  input: {
    fontSize: 15,
    lineHeight: 20,
    maxHeight: 112,
    minHeight: 24,
    paddingTop: 4,
    paddingBottom: 4,
  },
  actionButton: {
    width: 46,
    height: 46,
    borderRadius: radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendArrow: {
    transform: [{ rotate: '35deg' }],
  },
});
