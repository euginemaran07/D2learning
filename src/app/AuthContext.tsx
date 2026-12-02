import React, { createContext, useCallback, useContext, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { UserDTO, UserRole } from '@shared/types/domain';
import { api, ApiError, ensureCsrfToken } from '../lib/api';

interface AuthContextValue {
  user: UserDTO | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<UserDTO>;
  register: (input: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    track?: string;
  }) => Promise<UserDTO>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function roleHomePath(role: UserRole): string {
  switch (role) {
    case 'admin':
      return '/admin';
    case 'teacher':
      return '/teacher';
    case 'student':
    default:
      return '/student';
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    void ensureCsrfToken();
  }, []);

  const { data: user = null, isLoading } = useQuery<UserDTO | null>({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      try {
        const res = await api.get<{ user: UserDTO }>('/auth/me');
        return res.user;
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          return null;
        }
        throw err;
      }
    },
    retry: false,
    staleTime: 60_000,
  });

  const login = useCallback(
    async (email: string, password: string) => {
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
      const res = await api.post<{ user: UserDTO }>('/auth/register', input);
      queryClient.setQueryData(['auth', 'me'], res.user);
      return res.user;
    },
    [queryClient]
  );

  const logout = useCallback(async () => {
    await api.post('/auth/logout');
    queryClient.setQueryData(['auth', 'me'], null);
    queryClient.clear();
  }, [queryClient]);

  const refreshUser = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
  }, [queryClient]);

  return (
    <AuthContext.Provider
      value={{ user, isLoading, login, register, logout, refreshUser }}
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
