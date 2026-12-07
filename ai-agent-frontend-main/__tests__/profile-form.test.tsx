import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProfileForm } from '@/components/profile/profile-form';

const { updateMutate } = vi.hoisted(() => ({ updateMutate: vi.fn() }));

vi.mock('@/providers/auth-provider', () => ({
  useAuth: () => ({
    user: {
      id: 'u1',
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      role: 'admin',
      jobTitle: 'Warehouse Lead',
      phone: '+91 98765 43210',
      bio: 'Keeps the shelves moving.',
      avatarUrl: null,
      memberSince: '2025-03-03T00:00:00.000Z',
    },
    can: () => true,
  }),
}));

vi.mock('@/hooks/useProfile', () => ({
  useUpdateProfile: () => ({ mutate: updateMutate, isPending: false }),
  useUploadAvatar: () => ({ mutate: vi.fn(), isPending: false }),
  useRemoveAvatar: () => ({ mutate: vi.fn(), isPending: false }),
}));

vi.mock('@/hooks/useAuth', () => ({
  useChangePassword: () => ({ mutate: vi.fn(), isPending: false }),
}));

describe('the profile form', () => {
  beforeEach(() => {
    updateMutate.mockClear();
  });

  it('shows the details of the account', () => {
    render(<ProfileForm />);
    expect(screen.getByLabelText('Name')).toHaveValue('Ada Lovelace');
    expect(screen.getByLabelText('Job title')).toHaveValue('Warehouse Lead');
    expect(screen.getByLabelText('Phone number')).toHaveValue('+91 98765 43210');
    expect(screen.getByLabelText('Bio')).toHaveValue('Keeps the shelves moving.');
  });

  it('shows the email, the role and the member since as read-only', () => {
    render(<ProfileForm />);
    expect(screen.getByLabelText('Email')).toHaveValue('ada@example.com');
    expect(screen.getByLabelText('Email')).toBeDisabled();
    expect(screen.getByText('admin')).toBeInTheDocument();
    expect(screen.getByText(/2025/)).toBeInTheDocument();
  });

  it('saves the changed details', async () => {
    const user = userEvent.setup();
    render(<ProfileForm />);

    const name = screen.getByLabelText('Name');
    await user.clear(name);
    await user.type(name, 'Ada Byron');
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() =>
      expect(updateMutate).toHaveBeenCalledWith({
        name: 'Ada Byron',
        jobTitle: 'Warehouse Lead',
        phone: '+91 98765 43210',
        bio: 'Keeps the shelves moving.',
      }),
    );
  });

  it('does not save a bio longer than 300 characters', async () => {
    const user = userEvent.setup();
    render(<ProfileForm />);

    const bio = screen.getByLabelText('Bio');
    await user.clear(bio);
    await user.type(bio, 'a'.repeat(301));
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    expect(await screen.findByText('Bio must be 300 characters or fewer')).toBeInTheDocument();
    expect(updateMutate).not.toHaveBeenCalled();
  });
});
