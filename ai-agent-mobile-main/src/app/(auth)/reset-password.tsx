import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowRight, KeyRound, Link2Off, Lock } from 'lucide-react-native';

import { AuthShell } from '@/components/auth/AuthShell';
import { Button } from '@/components/ui/Button';
import { FormInput } from '@/components/ui/FormField';
import { useToast } from '@/components/ui/Toast';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { resetPasswordSchema, type ResetPasswordInput } from '@/lib/validations/auth';
import { useTheme } from '@/theme/ThemeProvider';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const toast = useToast();
  const { colors } = useTheme();
  const { token } = useLocalSearchParams<{ token?: string }>();
  const [busy, setBusy] = useState(false);

  const { control, handleSubmit } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token: token ?? '', password: '', confirmPassword: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setBusy(true);
    try {
      await api.post('/auth/reset-password', { token: values.token, password: values.password });
      toast.success('Password updated. Sign in with your new password.');
      router.replace('/login');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not reset your password. Request a new link.'));
    } finally {
      setBusy(false);
    }
  });

  if (!token) {
    return (
      <AuthShell
        title="Reset link incomplete"
        subtitle="This screen needs the link from your reset email. Request a new one and use the link that arrives."
        icon={
          <View style={[styles.icon, { backgroundColor: colors.brandSoft }]}>
            <Link2Off size={22} color={colors.brand1} />
          </View>
        }
        footer={
          <Text style={[styles.footer, { color: colors.mutedForeground }]}>
            <Link href="/login" style={styles.linkRow}>
              <Text style={[styles.link, { color: colors.primary }]}>Back to sign in</Text>
            </Link>
          </Text>
        }
      >
        <Button
          label="Request a new link"
          fullWidth
          size="lg"
          onPress={() => router.replace('/forgot-password')}
          icon={<ArrowRight size={16} color={colors.primaryForeground} />}
        />
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Choose a new password"
      subtitle="Pick something you have not used before. You will sign in with it straight after."
      icon={
        <View style={[styles.icon, { backgroundColor: colors.brandSoft }]}>
          <KeyRound size={22} color={colors.brand1} />
        </View>
      }
      footer={
        <Text style={[styles.footer, { color: colors.mutedForeground }]}>
          <Link href="/login" style={styles.linkRow}>
            <Text style={[styles.link, { color: colors.primary }]}>Back to sign in</Text>
          </Link>
        </Text>
      }
    >
      <FormInput
        control={control}
        name="password"
        label="New password"
        placeholder="At least 8 characters"
        secureTextEntry
        autoComplete="new-password"
        icon={<Lock size={16} color={colors.mutedForeground} />}
        returnKeyType="next"
      />

      <FormInput
        control={control}
        name="confirmPassword"
        label="Confirm new password"
        placeholder="Type it again"
        secureTextEntry
        autoComplete="new-password"
        returnKeyType="go"
        onSubmitEditing={onSubmit}
      />

      <Button
        label={busy ? 'Saving…' : 'Update password'}
        onPress={() => void onSubmit()}
        loading={busy}
        disabled={busy}
        fullWidth
        size="lg"
        icon={busy ? undefined : <ArrowRight size={16} color={colors.primaryForeground} />}
      />
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: { marginTop: 20, textAlign: 'center', fontSize: 14 },
  linkRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  link: { fontWeight: '600' },
});
