'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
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

const defaults: FormValues = { subject: '', customer: '', description: '', priority: 'medium' };

const fieldClass =
  'w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive';

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-xs text-destructive">{message}</p> : null;
}

export function NewTicketDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const create = useCreateTicket();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: defaults });

  const close = () => {
    reset(defaults);
    onOpenChange(false);
  };

  const onSubmit = (values: FormValues) => create.mutate(values, { onSuccess: close });

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? onOpenChange(true) : close())}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New ticket</DialogTitle>
          <DialogDescription>
            It starts as open and goes to the Triage Agent. You can reassign it later.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="ticket-subject" className="text-sm font-medium">
              Subject
            </label>
            <Input
              id="ticket-subject"
              aria-invalid={!!errors.subject}
              placeholder="For example: Refund not received"
              {...register('subject')}
            />
            <FieldError message={errors.subject?.message} />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ticket-customer" className="text-sm font-medium">
              Customer
            </label>
            <Input
              id="ticket-customer"
              aria-invalid={!!errors.customer}
              placeholder="Customer or company name"
              {...register('customer')}
            />
            <FieldError message={errors.customer?.message} />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ticket-priority" className="text-sm font-medium">
              Priority
            </label>
            <select id="ticket-priority" className={`${fieldClass} h-9`} {...register('priority')}>
              {ticketPriorities.map((p) => (
                <option key={p} value={p}>
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ticket-description" className="text-sm font-medium">
              Description
            </label>
            <textarea
              id="ticket-description"
              rows={4}
              aria-invalid={!!errors.description}
              placeholder="What happened, and what does the customer need?"
              className={`${fieldClass} min-h-24 py-2`}
              {...register('description')}
            />
            <FieldError message={errors.description?.message} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={close} disabled={create.isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? 'Creating…' : 'Create ticket'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}