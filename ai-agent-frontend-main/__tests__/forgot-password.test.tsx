import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ForgotPasswordPage from '@/app/(auth)/forgot-password/page';

const { mutate } = vi.hoisted(() => ({ mutate: vi.fn() }));
vi.mock('@/hooks/useAuth', () => ({
  useForgotPassword: () => ({ mutate, isPending: false, isError: false, error: null }),
}));

const RESET_URL = 'http://localhost:3000/reset-password?token=abc123';

type MutateOptions = { onSuccess?: (data: { ok: boolean; resetUrl: string | null }) => void };

/** Answers the mutation the way the API does, so the page gets a result. */
function answerWith(resetUrl: string | null) {
  mutate.mockImplementation((...args) => {
    const options = args[1] as MutateOptions | undefined;
    options?.onSuccess?.({ ok: true, resetUrl });
  });
}

/** The calls that carry a form payload, ignoring Vitest's own cleanup-time calls. */
const submits = () => mutate.mock.calls.filter((call) => call.length === 2);

describe('forgot password page', () => {
  beforeEach(() => {
    mutate.mockClear();
    mutate.mockReset();
  });

  it('submits the email address', async () => {
    const user = userEvent.setup();
    render(<ForgotPasswordPage />);

    await user.type(screen.getByLabelText('Work email'), 'admin@example.com');
    await user.click(screen.getByRole('button', { name: /send reset link/i }));

    await waitFor(() =>
      expect(mutate).toHaveBeenCalledWith(
        { email: 'admin@example.com' },
        expect.objectContaining({ onSuccess: expect.any(Function) }),
      ),
    );
  });

  it('shows the reset link when the server returns one', async () => {
    const user = userEvent.setup();
    answerWith(RESET_URL);
    render(<ForgotPasswordPage />);

    await user.type(screen.getByLabelText('Work email'), 'admin@example.com');
    await user.click(screen.getByRole('button', { name: /send reset link/i }));

    expect(await screen.findByText('Check your inbox')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: RESET_URL })).toHaveAttribute('href', RESET_URL);
    expect(submits()).toHaveLength(1);
  });

  it('says nothing about a link when the server sends none', async () => {
    const user = userEvent.setup();
    answerWith(null);
    render(<ForgotPasswordPage />);

    await user.type(screen.getByLabelText('Work email'), 'admin@example.com');
    await user.click(screen.getByRole('button', { name: /send reset link/i }));

    expect(await screen.findByText('Check your inbox')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /reset-password\?token=/ })).not.toBeInTheDocument();
  });
});
