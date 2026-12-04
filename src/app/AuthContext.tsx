import React, { createContext, useCallback, useContext } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { UserDTO, UserRole } from '@shared/types/domain';
import { api } from '../lib/api';

interface AuthContextValue {
  user: UserDTO | null;
  isLoading: boolean;
  postLogoutRedirect: string | null;
  clearPostLogoutRedirect: () => void;
  login: (email: string, password: string) => Promise<UserDTO>;
  register: (input: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    track?: string;
  }) => Promise<UserDTO>;
  logout: (redirectTo?: string) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function roleHomePath(role: UserRole): string {
  switch (role) {
    case 'admin':
      return '/admin/dashboard';
    case 'teacher':
      return '/teacher/dashboard';
    case 'parent':
      return '/parent/dashboard';
    case 'student':
    default:
      return '/student/dashboard';
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = useQueryClient();
  const [postLogoutRedirect, setPostLogoutRedirect] = React.useState<string | null>(null);

  const clearPostLogoutRedirect = useCallback(() => {
    setPostLogoutRedirect(null);
  }, []);

  const { data: user = null, isLoading } = useQuery<UserDTO | null>({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      const res = await api.get<{ user: UserDTO | null }>('/auth/session');
      return res.user;
    },
    retry: false,
    staleTime: 60_000,
  });

  const login = useCallback(
    async (email: string, password: string) => {
      setPostLogoutRedirect(null);
      const res = await api.post<{ user: UserDTO }>('/auth/login', {
        email,
        password,
      });
      queryClient.setQueryData(['auth', 'me'], res.user);
      return res.user;
    },
    [queryClient]
  );

  const register = useCallback(
    async (input: {
      name: string;
      email: string;
      password: string;
      phone?: string;
      track?: string;
    }) => {
      setPostLogoutRedirect(null);
      const res = await api.post<{ user: UserDTO }>('/auth/register', input);
      queryClient.setQueryData(['auth', 'me'], res.user);
      return res.user;
    },
    [queryClient]
  );

  const logout = useCallback(
    async (redirectTo?: string) => {
      await api.post('/auth/logout');
      if (redirectTo) {
        setPostLogoutRedirect(redirectTo);
      }
      queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== 'auth' });
      queryClient.setQueryData(['auth', 'me'], null);
    },
    [queryClient]
  );

  const refreshUser = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
  }, [queryClient]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        postLogoutRedirect,
        clearPostLogoutRedirect,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
