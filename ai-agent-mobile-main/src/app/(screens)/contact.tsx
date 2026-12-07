import { useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Mail } from 'lucide-react-native';

import { Screen } from '@/components/ui/Screen';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FormInput, FormTextarea } from '@/components/ui/FormField';
import { useToast } from '@/components/ui/Toast';
import { api } from '@/lib/api';
import { SUPPORT_EMAIL, supportMailto } from '@/lib/contact';
import { getErrorMessage } from '@/lib/errors';
import { useTheme } from '@/theme/ThemeProvider';
import { radius, spacing } from '@/theme/tokens';

const schema = z.object({
  name: z.string().min(1, 'Tell us your name').max(80),
  email: z.email('Enter a valid email address'),
  subject: z.string().min(1, 'Add a subject').max(120),
  message: z.string().min(10, 'Write at least 10 characters').max(2000),
});

type FormValues = z.infer<typeof schema>;

export default function ContactScreen() {
  const { colors } = useTheme();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const { control, handleSubmit, reset } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', subject: '', message: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setBusy(true);
    try {
      await api.post('/contact', values);
      toast.success("Message sent. We'll get back to you soon.");
      reset({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not send your message. Please try again.'));
    } finally {
      setBusy(false);
    }
  });

  return (
    <Screen title="Message us" subtitle="Questions, feedback or a problem? Send us a note." back>
      <View style={[styles.notice, { backgroundColor: colors.brandSoft }]}>
        <Mail size={16} color={colors.brand1} />
        <Text style={[styles.noticeText, { color: colors.foreground }]}>
          Prefer email? Write to{' '}
          <Text
            style={[styles.link, { color: colors.brand1 }]}
            onPress={() => Linking.openURL(supportMailto('Message from the contact form'))}
          >
            {SUPPORT_EMAIL}
          </Text>
          . We usually reply within one working day.
        </Text>
      </View>

      <Card>
        <CardHeader title="Your message" />
        <FormInput
          control={control}
          name="name"
          label="Name"
          placeholder="Your name"
          returnKeyType="next"
        />
        <FormInput
          control={control}
          name="email"
          label="Email"
          placeholder="Your email"
          keyboardType="email-address"
          autoCapitalize="none"
          returnKeyType="next"
        />
        <FormInput
          control={control}
          name="subject"
          label="Subject"
          placeholder="Subject"
          returnKeyType="next"
        />
        <FormTextarea
          control={control}
          name="message"
          label="Message"
          placeholder="Your message"
          rows={6}
        />
      </Card>

      <Button
        label={busy ? 'Sending…' : 'Send message'}
        onPress={() => void onSubmit()}
        loading={busy}
        disabled={busy}
        fullWidth
        size="lg"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  notice: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.md,
  },
  noticeText: { flex: 1, fontSize: 13, lineHeight: 19 },
  link: { fontWeight: '600', textDecorationLine: 'underline' },
});
