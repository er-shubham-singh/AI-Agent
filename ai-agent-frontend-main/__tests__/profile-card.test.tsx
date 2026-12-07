import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProfileCard } from '@/components/settings/profile-card';

const { authUser } = vi.hoisted(() => ({
  authUser: {
    id: 'u1',
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    role: 'admin' as const,
    jobTitle: null as string | null,
    phone: null as string | null,
    bio: null as string | null,
    avatarUrl: null as string | null,
    memberSince: '2025-03-03T00:00:00.000Z',
  },
}));

vi.mock('@/providers/auth-provider', () => ({
  useAuth: () => ({
    user: authUser,
    can: () => true,
  }),
}));

describe('ProfileCard', () => {
  it('shows the identity and what is still missing', () => {
    render(<ProfileCard />);
    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
    expect(screen.getByText('ada@example.com')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '43');
  });

  it('shows the details that are on the account', () => {
    authUser.jobTitle = 'Warehouse Lead';
    authUser.phone = '+91 98765 43210';
    render(<ProfileCard />);
    expect(screen.getByText('Warehouse Lead')).toBeInTheDocument();
    expect(screen.getByText('+91 98765 43210')).toBeInTheDocument();
    authUser.jobTitle = null;
    authUser.phone = null;
  });

  it('opens the profile page, where the details can be changed', () => {
    render(<ProfileCard />);
    expect(screen.getByRole('link', { name: /open profile/i })).toHaveAttribute(
      'href',
      '/profile',
    );
  });
});
