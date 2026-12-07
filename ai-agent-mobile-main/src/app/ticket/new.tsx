import { useState } from 'react';
import { useRouter } from 'expo-router';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Screen } from '@/components/ui/Screen';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FormInput, FormSelect, FormTextarea } from '@/components/ui/FormField';
import { useCreateTicket } from '@/hooks/useCreateTicket';
import { ticketPriorities } from '@/types/ticket';

const schema = z.object({
  subject: z
    .string()
    .trim()
    .min(3, 'Enter a subject of at least 3 characters')
    .max(120, 'Keep the subject under 120 characters'),
  customer: z
    .string()
    .trim()
    .min(2, 'Enter the customer name')
    .max(120, 'Keep the customer name under 120 characters'),
  description: z
    .string()
    .trim()
    .min(10, 'Describe the problem in at least 10 characters')
    .max(2000, 'Keep the description under 2000 characters'),
  priority: z.enum(ticketPriorities),
});

type FormValues = z.infer<typeof schema>;

const defaults: FormValues = {
  subject: '',
  customer: '',
  description: '',
  priority: 'medium',
};

export default function NewTicketScreen() {
  const router = useRouter();
  const create = useCreateTicket();
  const [busy, setBusy] = useState(false);

  const { control, handleSubmit, reset } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: defaults,
  });

  const onSubmit = handleSubmit(async (values) => {
    setBusy(true);
    create.mutate(values, {
      onSuccess: (ticket) => {
        reset(defaults);
        router.replace(`/ticket/${ticket.id}`);
      },
      onSettled: () => setBusy(false),
    });
  });

  return (
    <Screen
      title="New ticket"
      subtitle="It starts as open and goes to the Triage Agent. You can reassign it later."
      back
    >
      <Card>
        <CardHeader title="Ticket details" />
        <FormInput
          control={control}
          name="subject"
          label="Subject"
          placeholder="For example: Refund not received"
          returnKeyType="next"
        />
        <FormInput
          control={control}
          name="customer"
          label="Customer"
          placeholder="Customer or company name"
          returnKeyType="next"
        />
        <FormSelect
          control={control}
          name="priority"
          label="Priority"
          options={ticketPriorities.map((p) => ({ value: p, label: p }))}
        />
        <FormTextarea
          control={control}
          name="description"
          label="Description"
          placeholder="What happened, and what does the customer need?"
          rows={5}
        />
      </Card>

      <Button
        label={busy ? 'Creating…' : 'Create ticket'}
        onPress={() => void onSubmit()}
        loading={busy}
        disabled={busy}
        fullWidth
        size="lg"
      />
    </Screen>
  );
}
