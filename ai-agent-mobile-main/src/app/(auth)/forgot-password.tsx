import { useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { isAxiosError } from 'axios';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'expo-router';
import { ArrowLeft, ArrowRight, KeyRound, Mail, Send } from 'lucide-react-native';

import { AuthShell } from '@/components/auth/AuthShell';
import { Button } from '@/components/ui/Button';
import { FormInput } from '@/components/ui/FormField';
import { useToast } from '@/components/ui/Toast';
import { api } from '@/lib/api';
import { SUPPORT_EMAIL } from '@/lib/contact';
import { getErrorMessage } from '@/lib/errors';
import { forgotPasswordSchema, type ForgotPasswordInput } from '@/lib/validations/auth';
import { useTheme } from '@/theme/ThemeProvider';

// Statuses that mean "this server has no reset route" rather than a bad email.
const NO_RESET_ROUTE = [404, 405, 501];

function errorMessage(error: unknown) {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    if (status && NO_RESET_ROUTE.includes(status)) {
      return 'This server does not have the password reset route, so it is running an older build. Restart the backend and try again.';
    }
    if (error.request && !error.response) {
      return 'Cannot reach the server. Check your connection and try again.';
    }
  }
  return getErrorMessage(error, 'Could not start the password reset');
}

export default function ForgotPasswordScreen() {
  const toast = useToast();
  const { colors } = useTheme();
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<{
    email: string;
    resetUrl: string | null;
    mobileResetUrl: string | null;
    emailed: boolean;
  } | null>(null);

  const { control, handleSubmit } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setBusy(true);
    try {
      const res = await api.post<{
        resetUrl?: string | null;
        mobileResetUrl?: string | null;
        emailed?: boolean;
      }>('/auth/forgot-password', { email: values.email });

      setSentTo({
        email: values.email,
        resetUrl: res.data.resetUrl ?? null,
        mobileResetUrl: res.data.mobileResetUrl ?? null,
        emailed: res.data.emailed ?? false,
      });
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  });

  if (sentTo) {
    return (
      <AuthShell
        title="Check your inbox"
        subtitle={`If an account exists for ${sentTo.email}, a reset link is on its way. The link expires in 30 minutes.`}
        icon={
          <View style={[styles.icon, { backgroundColor: colors.brandSoft }]}>
            <Send size={22} color={colors.brand1} />
          </View>
        }
        footer={
          <Text style={[styles.footer, { color: colors.mutedForeground }]}>
            <Link href="/login" style={styles.linkRow}>
              <ArrowLeft size={14} color={colors.primary} />
              <Text style={[styles.link, { color: colors.primary }]}>Back to sign in</Text>
            </Link>
          </Text>
        }
      >
        {(sentTo.mobileResetUrl || sentTo.resetUrl) && (
          <View style={[styles.devBox, { backgroundColor: `${colors.chart3}1f`, borderColor: `${colors.chart3}55` }]}>
            <Text style={[styles.devTitle, { color: colors.chart3 }]}>
              {sentTo.emailed ? 'Development mode' : 'The email could not be sent'}
            </Text>
            <Text style={[styles.devText, { color: colors.mutedForeground }]}>
              {sentTo.emailed
                ? 'The API returns the link directly, so you can test without a mailbox.'
                : 'The link is here instead.'}
            </Text>
            {sentTo.mobileResetUrl ? (
              <Text
                style={[styles.devUrl, { color: colors.foreground }]}
                onPress={() => Linking.openURL(sentTo.mobileResetUrl!)}
              >
                {sentTo.mobileResetUrl}
              </Text>
            ) : sentTo.resetUrl ? (
              <Text
                style={[styles.devUrl, { color: colors.foreground }]}
                onPress={() => Linking.openURL(sentTo.resetUrl!)}
              >
                {sentTo.resetUrl}
              </Text>
            ) : null}
          </View>
        )}

        <Button
          label="Back to sign in"
          variant="outline"
          fullWidth
          size="lg"
          onPress={() => setSentTo(null)}
          icon={<ArrowRight size={16} color={colors.foreground} />}
        />
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter the email you signed up with and we'll send a reset link."
      icon={
        <View style={[styles.icon, { backgroundColor: colors.brandSoft }]}>
          <KeyRound size={22} color={colors.brand1} />
        </View>
      }
      footer={
        <Text style={[styles.footer, { color: colors.mutedForeground }]}>
          <Link href="/login" style={styles.linkRow}>
            <ArrowLeft size={14} color={colors.primary} />
            <Text style={[styles.link, { color: colors.primary }]}>Back to sign in</Text>
          </Link>
        </Text>
      }
    >
      <FormInput
        control={control}
        name="email"
        label="Work email"
        placeholder="you@company.com"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        icon={<Mail size={16} color={colors.mutedForeground} />}
        returnKeyType="go"
        onSubmitEditing={onSubmit}
      />

      <Button
        label={busy ? 'Sending…' : 'Send reset link'}
        onPress={() => void onSubmit()}
        loading={busy}
        disabled={busy}
        fullWidth
        size="lg"
        icon={busy ? undefined : <ArrowRight size={16} color={colors.primaryForeground} />}
      />

      <Text style={[styles.support, { color: colors.mutedForeground }]}>
        Need help? Email {SUPPORT_EMAIL}.
      </Text>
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
  devBox: { borderWidth: 1, borderRadius: 10, padding: 12, gap: 4 },
  devTitle: { fontSize: 12, fontWeight: '700' },
  devText: { fontSize: 12, lineHeight: 17 },
  devUrl: { fontSize: 11, lineHeight: 16, textDecorationLine: 'underline' },
  support: { fontSize: 12, textAlign: 'center' },
  footer: { marginTop: 20, textAlign: 'center', fontSize: 14 },
  linkRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  link: { fontWeight: '600' },
});
