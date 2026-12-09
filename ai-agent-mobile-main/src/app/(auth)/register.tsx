import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useRouter } from 'expo-router';
import { ArrowRight, Check, Lock, Mail, ShieldCheck, UserRound } from 'lucide-react-native';

import { AuthShell } from '@/components/auth/AuthShell';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { Button } from '@/components/ui/Button';
import { FormInput } from '@/components/ui/FormField';
import { useToast } from '@/components/ui/Toast';
import { getErrorMessage } from '@/lib/errors';
import { registerSchema, type RegisterInput } from '@/lib/validations/auth';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/theme/ThemeProvider';

export default function RegisterScreen() {
  const router = useRouter();
  const toast = useToast();
  const { colors } = useTheme();
  const { signUp } = useAuth();
  const [busy, setBusy] = useState(false);

  const { control, handleSubmit } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  const password = useWatch({ control, name: 'password' }) ?? '';
  const rules = [
    { label: '8+ characters', met: password.length >= 8 },
    { label: 'Uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'A number', met: /[0-9]/.test(password) },
  ];

  const onSubmit = handleSubmit(async (values) => {
    setBusy(true);
    try {
      await signUp(values.name, values.email, values.password);
      toast.success('Account created — complete your profile or continue');
      router.replace('/profile?welcome=1');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not create the account'));
    } finally {
      setBusy(false);
    }
  });

  return (
    <AuthShell
      activeMode="register"
      title="Create your account"
      subtitle="Start with read-only access, then ask an admin for a role."
      icon={
        <View style={[styles.icon, { backgroundColor: colors.brandSoft }]}>
          <ShieldCheck size={22} color={colors.brand1} />
        </View>
      }
      footer={
        <Text style={[styles.footer, { color: colors.mutedForeground }]}>
          Already have an account?{' '}
          <Text style={[styles.link, { color: colors.primary }]}>
            <Link href="/login">Sign in</Link>
          </Text>
        </Text>
      }
    >
      <GoogleSignInButton dividerLabel="or sign up with email" disabled={busy} />

      <FormInput
        control={control}
        name="name"
        label="Full name"
        placeholder="Priya Sharma"
        autoComplete="name"
        icon={<UserRound size={16} color={colors.mutedForeground} />}
        returnKeyType="next"
      />

      <FormInput
        control={control}
        name="email"
        label="Work email"
        placeholder="you@company.com"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        icon={<Mail size={16} color={colors.mutedForeground} />}
        returnKeyType="next"
      />

      <View style={styles.passwordBlock}>
        <FormInput
          control={control}
          name="password"
          label="Password"
          placeholder="Create a password"
          secureTextEntry
          autoComplete="new-password"
          icon={<Lock size={16} color={colors.mutedForeground} />}
          returnKeyType="next"
        />
        <View style={styles.rules}>
          {rules.map((rule) => (
            <View
              key={rule.label}
              style={[
                styles.rule,
                {
                  borderColor: rule.met ? colors.chart4 : colors.border,
                  backgroundColor: rule.met ? `${colors.chart4}1a` : 'transparent',
                },
              ]}
            >
              <Check size={10} color={rule.met ? colors.chart4 : colors.mutedForeground} />
              <Text
                style={[
                  styles.ruleText,
                  { color: rule.met ? colors.chart4 : colors.mutedForeground },
                ]}
              >
                {rule.label}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <FormInput
        control={control}
        name="confirmPassword"
        label="Confirm password"
        placeholder="Repeat your password"
        secureTextEntry
        autoComplete="new-password"
        icon={<Lock size={16} color={colors.mutedForeground} />}
        returnKeyType="go"
        onSubmitEditing={onSubmit}
      />

      <Button
        label={busy ? 'Creating account…' : 'Create account'}
        onPress={() => void onSubmit()}
        loading={busy}
        disabled={busy}
        fullWidth
        size="lg"
        icon={busy ? undefined : <ArrowRight size={16} color={colors.primaryForeground} />}
      />

      <View style={[styles.notice, { backgroundColor: colors.muted }]}>
        <Text style={[styles.noticeText, { color: colors.mutedForeground }]}>
          New accounts start as viewers. An administrator can grant agent or admin permissions from
          Settings.
        </Text>
      </View>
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
  passwordBlock: { gap: 8 },
  rules: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  rule: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  ruleText: { fontSize: 10, fontWeight: '500' },
  notice: { padding: 10, borderRadius: 10 },
  noticeText: { fontSize: 11, lineHeight: 16 },
  footer: { marginTop: 20, textAlign: 'center', fontSize: 14 },
  link: { fontWeight: '600' },
});
