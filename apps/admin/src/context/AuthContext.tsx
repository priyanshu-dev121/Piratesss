import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, setCsrfToken } from '../lib/api';

export type AdminRole = 'SUPER_ADMIN' | 'ADMIN' | 'EDITOR' | 'APPLICATION_MANAGER' | 'PLAYER';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  playerId?: string | null;
  twoFactorEnabled?: boolean;
  lastLogin?: string | null;
}

export interface LoginResult {
  requires2FA?: boolean;
  challengeToken?: string;
}

interface AuthContextValue {
  user: AdminUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<LoginResult>;
  verifyLogin2FA: (challengeToken: string, code: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      const data = await apiRequest<{ user: AdminUser; csrfToken: string }>('/auth/me');
      setUser(data.user);
      setCsrfToken(data.csrfToken);
    } catch {
      setUser(null);
      setCsrfToken('');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const login = useCallback(async (email: string, password: string): Promise<LoginResult> => {
    const data = await apiRequest<{
      user?: AdminUser;
      csrfToken?: string;
      requires2FA?: boolean;
      challengeToken?: string;
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (data.requires2FA && data.challengeToken) {
      return { requires2FA: true, challengeToken: data.challengeToken };
    }

    if (data.csrfToken) setCsrfToken(data.csrfToken);
    if (data.user) setUser(data.user);
    return { requires2FA: false };
  }, []);

  const verifyLogin2FA = useCallback(async (challengeToken: string, code: string) => {
    const data = await apiRequest<{ user: AdminUser; csrfToken: string }>(
      '/auth/2fa/verify-login',
      {
        method: 'POST',
        body: JSON.stringify({ challengeToken, code }),
      }
    );
    setCsrfToken(data.csrfToken);
    setUser(data.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } finally {
      setCsrfToken('');
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, verifyLogin2FA, logout, refreshSession }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
