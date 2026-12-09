import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { api, setUnauthorizedHandler, tokenFromResponse } from '@/lib/api';
import { clearToken, readToken, writeToken } from '@/lib/session';
import { hasPermission, type Permission } from '@/lib/permissions';
import type { Role, User } from '@/types/user';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'error';

type AuthContextValue = {
  user: User | null;
  status: AuthStatus;
  /** The session token, for the few places that need it outside the api client. */
  token: string | null;
  can: (permission: Permission) => boolean;
  signIn: (email: string, password: string) => Promise<User>;
  signInWithFirebaseToken: (idToken: string) => Promise<User>;
  signUp: (name: string, email: string, password: string) => Promise<User>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
};
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  // Restore the saved session on start.
  useEffect(() => {
    let cancelled = false;
    readToken().then((saved) => {
      if (cancelled) return;
      setToken(saved);
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const forgetSession = useCallback(() => {
    setToken(null);
    void clearToken();
    queryClient.clear();
  }, [queryClient]);

  // A 401 anywhere in the app means the session is dead. Drop it and send
  // the user back to the login screen.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      forgetSession();
      router.replace('/login');
    });
    return () => setUnauthorizedHandler(null);
  }, [forgetSession, router]);

  const meQuery = useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const res = await api.get<{ user: User }>('/auth/me');
      return res.data.user;
    },
    enabled: ready && !!token,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });

  const signIn = useCallback(
    async (email: string, password: string) => {
      const res = await api.post<{ user: User; token?: string }>('/auth/login', {
        email,
        password,
      });
      const newToken = tokenFromResponse(res.data);
      if (!newToken) throw new Error('The server did not return a session token.');
      await writeToken(newToken);
      setToken(newToken);
      queryClient.setQueryData(['me'], res.data.user);
      return res.data.user;
    },
    [queryClient],
  );

  const signUp = useCallback(
    async (name: string, email: string, password: string) => {
      const res = await api.post<{ user: User; token?: string }>('/auth/register', {
        name,
        email,
        password,
      });
      const newToken = tokenFromResponse(res.data);
      if (!newToken) throw new Error('The server did not return a session token.');
      await writeToken(newToken);
      setToken(newToken);
      queryClient.setQueryData(['me'], res.data.user);
      return res.data.user;
    },
    [queryClient],
  );

  const signInWithFirebaseToken = useCallback(
    async (idToken: string) => {
      const res = await api.post<{ user: User; token?: string }>('/auth/firebase', { idToken });
      const newToken = tokenFromResponse(res.data);
      if (!newToken) throw new Error('The server did not return a session token.');
      await writeToken(newToken);
      setToken(newToken);
      queryClient.setQueryData(['me'], res.data.user);
      return res.data.user;
    },
    [queryClient],
  );

  const signOut = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Signing out locally has to work even when the server is unreachable.
    }
    forgetSession();
  }, [forgetSession]);

  const refresh = useCallback(async () => {
    await meQuery.refetch();
  }, [meQuery]);

  const user = meQuery.data ?? null;

  // A 401 is handled by the api interceptor, which drops the token. Any other
  // failure is a network problem, and the user should get a retry button
  // rather than being thrown back to the login screen.
  const status: AuthStatus = !ready
    ? 'loading'
    : token
      ? user
        ? 'authenticated'
        : meQuery.isError
          ? 'error'
          : 'loading'
      : 'unauthenticated';

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      token,
      can: (permission: Permission) => hasPermission(user?.role as Role | undefined, permission),
      signIn,
      signInWithFirebaseToken,
      signUp,
      signOut,
      refresh,
    }),
    [user, status, token, signIn, signInWithFirebaseToken, signUp, signOut, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside an AuthProvider');
  return auth;
}
