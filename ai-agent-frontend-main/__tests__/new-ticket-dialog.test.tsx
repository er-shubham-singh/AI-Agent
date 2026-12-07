import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NewTicketDialog } from '@/components/tickets/new-ticket-dialog';

const { createMutate } = vi.hoisted(() => ({ createMutate: vi.fn() }));

vi.mock('@/hooks/useCreateTicket', () => ({
  useCreateTicket: () => ({ mutate: createMutate, isPending: false }),
}));

describe('NewTicketDialog', () => {
  beforeEach(() => createMutate.mockClear());

  it('shows what is missing and does not submit an empty form', async () => {
    const user = userEvent.setup();
    render(<NewTicketDialog open onOpenChange={() => {}} />);

    await user.click(screen.getByRole('button', { name: 'Create ticket' }));

    expect(await screen.findByText('Enter a subject of at least 3 characters')).toBeInTheDocument();
    expect(screen.getByText('Enter the customer name')).toBeInTheDocument();
    expect(screen.getByText('Describe the problem in at least 10 characters')).toBeInTheDocument();
    expect(createMutate).not.toHaveBeenCalled();
  });

  it('submits the trimmed values with the chosen priority', async () => {
    const user = userEvent.setup();
    render(<NewTicketDialog open onOpenChange={() => {}} />);

    await user.type(screen.getByLabelText('Subject'), '  Cannot log in  ');
    await user.type(screen.getByLabelText('Customer'), 'Asha Rao');
    await user.selectOptions(screen.getByLabelText('Priority'), 'urgent');
    await user.type(
      screen.getByLabelText('Description'),
      'The customer cannot log in since this morning.',
    );
    await user.click(screen.getByRole('button', { name: 'Create ticket' }));

    await waitFor(() =>
      expect(createMutate).toHaveBeenCalledWith(
        {
          subject: 'Cannot log in',
          customer: 'Asha Rao',
          description: 'The customer cannot log in since this morning.',
          priority: 'urgent',
        },
        expect.anything(),
      ),
    );
  });
});