import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import type {
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
} from '@/lib/validations/auth';
import type { User } from '@/types/user';

// Auth calls give up after 30s so Render cold starts or slow SMTP do not fail prematurely.
const AUTH_TIMEOUT_MS = 30_000;

/**
 * The pending full-page-load fallback, if there is one. It belongs to the
 * page that started it, so it is thrown away when that page is left.
 */
let dashboardFallback: ReturnType<typeof setTimeout> | undefined;

function clearDashboardFallback() {
  if (dashboardFallback === undefined) return;
  clearTimeout(dashboardFallback);
  dashboardFallback = undefined;
}

/**
 * Opens the dashboard. The client-side router is tried first; if it has not
 * committed within a couple of seconds (a slow or dropped connection can leave
 * the request hanging) a full page load finishes the job, so the user is never
 * left staring at a success message with nothing happening.
 */
function navigateWithFallback(router: { replace: (href: string) => void }, target: string) {
  const targetPath = target.split('?')[0];
  router.replace(target);
  clearDashboardFallback();
  dashboardFallback = setTimeout(() => {
    dashboardFallback = undefined;
    if (window.location.pathname !== targetPath) {
      // A full page load is the fallback when the router never commits, so
      // the session cookie is sent with a plain document request.
      window.location.assign(target);
    }
  }, 2500);
}

function goToDashboard(router: { replace: (href: string) => void }) {
  navigateWithFallback(router, '/dashboard');
}

function goToProfileSetup(router: { replace: (href: string) => void }) {
  navigateWithFallback(router, '/profile?welcome=1');
}

/**
 * The fallback of goToDashboard only belongs to the page that asked for it.
 * When the person leaves that page the timer must not drag them back to the
 * dashboard and undo what they clicked.
 */
function useCancelDashboardFallback() {
  useEffect(() => clearDashboardFallback, []);
}

export function useLogin() {
  const router = useRouter();
  const queryClient = useQueryClient();
  useCancelDashboardFallback();
  return useMutation({
    mutationFn: async (data: LoginInput) =>
      (await api.post<{ user: User }>('/auth/login', data, { timeout: AUTH_TIMEOUT_MS })).data,
    onSuccess: ({ user }) => {
      queryClient.setQueryData(['me'], user);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}`);
      // replace() instead of push() + refresh(): no Back button to the login
      // form and no second round trip before the dashboard starts rendering.
      goToDashboard(router);
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Login failed')),
  });
}

export function useRegister() {
  const router = useRouter();
  const queryClient = useQueryClient();
  useCancelDashboardFallback();
  return useMutation({
    mutationFn: async ({ name, email, password }: RegisterInput) => {
      // The backend signs the new account in and sets the session cookie, so
      // this is one request instead of a sign-up followed by a sign-in.
      const { data } = await api.post<{ user: User }>(
        '/auth/register',
        { name, email, password },
        { timeout: AUTH_TIMEOUT_MS },
      );
      return data.user;
    },
    onSuccess: (user) => {
      queryClient.setQueryData(['me'], user);
      toast.success('Account created — complete your profile details or continue.');
      goToProfileSetup(router);
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Registration failed')),
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: async ({ email }: ForgotPasswordInput) =>
      (
        await api.post<{ ok: boolean; resetUrl?: string | null; emailed?: boolean }>(
          '/auth/forgot-password',
          { email },
          { timeout: AUTH_TIMEOUT_MS },
        )
      ).data,
  });
}

export function useResetPassword() {
  const router = useRouter();
  return useMutation({
    mutationFn: async ({ token, password }: ResetPasswordInput) => {
      await api.post(
        '/auth/reset-password',
        { token, password },
        { timeout: AUTH_TIMEOUT_MS },
      );
    },
    onSuccess: () => {
      toast.success('Password updated. Sign in with your new password.');
      // The reset does not open a session, so the user signs in again.
      router.replace('/login');
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Could not reset your password')),
  });
}

export function useLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await api.post('/auth/logout', undefined, { timeout: AUTH_TIMEOUT_MS });
    },
    onSettled: () => {
      queryClient.clear();
      router.replace('/login');
      router.refresh();
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Could not sign out')),
  });
}

export function useChangePassword() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { currentPassword?: string; newPassword: string }) => {
      await api.post(
        '/auth/change-password',
        {
          ...(data.currentPassword ? { currentPassword: data.currentPassword } : {}),
          newPassword: data.newPassword,
        },
        { timeout: AUTH_TIMEOUT_MS },
      );
    },
    onSuccess: () => {
      queryClient.setQueryData<User>(['me'], (prev) =>
        prev ? { ...prev, hasPassword: true } : prev,
      );
      toast.success('Password updated. Use it the next time you sign in.');
    },
    onError: (e) => toast.error(getErrorMessage(e, 'Could not update your password')),
  });
}
