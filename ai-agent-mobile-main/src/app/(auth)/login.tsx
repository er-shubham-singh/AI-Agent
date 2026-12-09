import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useRouter } from 'expo-router';
import { ArrowRight, KeyRound, Mail } from 'lucide-react-native';

import { AuthShell } from '@/components/auth/AuthShell';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { AnimatedSparklesIcon } from '@/components/ui/AnimatedIcons';
import { Button } from '@/components/ui/Button';
import { FormInput } from '@/components/ui/FormField';
import { useToast } from '@/components/ui/Toast';
import { getErrorMessage } from '@/lib/errors';
import { loginSchema, type LoginInput } from '@/lib/validations/auth';
import { useAuth } from '@/providers/AuthProvider';
import { useTheme } from '@/theme/ThemeProvider';

export default function LoginScreen() {
  const router = useRouter();
  const toast = useToast();
  const { colors } = useTheme();
  const { signIn } = useAuth();
  const [busy, setBusy] = useState(false);

  const { control, handleSubmit } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setBusy(true);
    try {
      await signIn(values.email, values.password);
      toast.success('Signed in');
      router.replace('/dashboard');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Sign in failed. Check your email and password.'));
    } finally {
      setBusy(false);
    }
  });

  return (
    <AuthShell
      activeMode="login"
      title="Welcome back"
      subtitle="Sign in to your agent operations workspace."
      icon={
        <View style={[styles.icon, { backgroundColor: colors.brandSoft }]}>
          <AnimatedSparklesIcon size={22} color={colors.brand1} />
        </View>
      }
      footer={
        <Text style={[styles.footer, { color: colors.mutedForeground }]}>
          New to the platform?{' '}
          <Text style={[styles.link, { color: colors.primary }]}>
            <Link href="/register">Create an account</Link>
          </Text>
        </Text>
      }
    >
      <GoogleSignInButton dividerLabel="or sign in with email" disabled={busy} />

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
          placeholder="Enter your password"
          secureTextEntry
          autoCapitalize="none"
          autoComplete="current-password"
          returnKeyType="go"
          onSubmitEditing={onSubmit}
        />
        <Link href="/forgot-password" style={styles.forgot}>
          <Text style={[styles.forgotText, { color: colors.primary }]}>Forgot password?</Text>
        </Link>
      </View>

      <Button
        label={busy ? 'Signing in…' : 'Sign in'}
        onPress={() => void onSubmit()}
        loading={busy}
        disabled={busy}
        fullWidth
        size="lg"
        icon={busy ? undefined : <ArrowRight size={16} color={colors.primaryForeground} />}
      />

      <View style={[styles.hint, { backgroundColor: colors.muted }]}>
        <KeyRound size={14} color={colors.mutedForeground} />
        <Text style={[styles.hintText, { color: colors.mutedForeground }]}>
          Trouble signing in? Reset your password from the link above.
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
  forgot: { alignSelf: 'flex-end' },
  forgotText: { fontSize: 12, fontWeight: '600' },
  footer: { marginTop: 20, textAlign: 'center', fontSize: 14 },
  link: { fontWeight: '600' },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 10,
  },
  hintText: { flex: 1, fontSize: 12, lineHeight: 17 },
});
