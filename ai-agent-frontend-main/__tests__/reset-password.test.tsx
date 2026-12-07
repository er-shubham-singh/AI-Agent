import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ResetPasswordForm } from '@/components/auth/reset-password-form';

const { mutate } = vi.hoisted(() => ({ mutate: vi.fn() }));
vi.mock('@/hooks/useAuth', () => ({
  useResetPassword: () => ({ mutate, isPending: false, isError: false, error: null }),
}));

describe('reset password form', () => {
  beforeEach(() => mutate.mockClear());

  it('asks for a new link when the reset link has no token', () => {
    render(<ResetPasswordForm token="" />);

    expect(screen.getByText('Reset link incomplete')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /request a new link/i })).toHaveAttribute(
      'href',
      '/forgot-password',
    );
  });

  it('rejects a password and confirmation that do not match', async () => {
    const user = userEvent.setup();
    render(<ResetPasswordForm token="abc123" />);

    await user.type(screen.getByLabelText('New password'), 'Secret123');
    await user.type(screen.getByLabelText('Confirm new password'), 'Different123');
    await user.click(screen.getByRole('button', { name: /update password/i }));

    expect(await screen.findByText('Passwords do not match')).toBeInTheDocument();
    expect(mutate).not.toHaveBeenCalled();
  });

  it('rejects a weak password', async () => {
    const user = userEvent.setup();
    render(<ResetPasswordForm token="abc123" />);

    await user.type(screen.getByLabelText('New password'), 'short');
    await user.type(screen.getByLabelText('Confirm new password'), 'short');
    await user.click(screen.getByRole('button', { name: /update password/i }));

    expect(await screen.findByText('At least 8 characters')).toBeInTheDocument();
    expect(mutate).not.toHaveBeenCalled();
  });

  it('submits the token from the link with the new password', async () => {
    const user = userEvent.setup();
    render(<ResetPasswordForm token="abc123" />);

    await user.type(screen.getByLabelText('New password'), 'Secret123');
    await user.type(screen.getByLabelText('Confirm new password'), 'Secret123');
    await user.click(screen.getByRole('button', { name: /update password/i }));

    await waitFor(() =>
      expect(mutate).toHaveBeenCalledWith(
        expect.objectContaining({ token: 'abc123', password: 'Secret123' }),
      ),
    );
  });
});
