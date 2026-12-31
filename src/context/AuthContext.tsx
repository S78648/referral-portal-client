import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/endpoints';
import type { AuthUser, UserRole } from '../types';

interface AuthContextValue {
  user: AuthUser | null;
  loginWithSso: (email: string) => Promise<{ ok: boolean; error?: string; demo?: boolean }>;
  loginDemo: (role: UserRole) => void;
  switchRole: (role: UserRole) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const DEMO_USERS_BY_ROLE: Record<UserRole, AuthUser> = {
  EMPLOYEE: {
    id: 1,
    userId: 1,
    name: 'Priya Nair',
    email: 'priya.nair@portal.local',
    role: 'EMPLOYEE',
    status: 'ACTIVE',
    country: 'India',
    token: 'demo-employee-token',
    isDemo: true,
  },
  RECRUITER: {
    id: 2,
    userId: 2,
    name: 'Jordan Lee',
    email: 'jordan.lee@portal.local',
    role: 'RECRUITER',
    status: 'ACTIVE',
    country: 'United States',
    token: 'demo-recruiter-token',
    isDemo: true,
  },
  ADMIN: {
    id: 3,
    userId: 3,
    name: 'Sumit Sirohi',
    email: 'admin@portal.local',
    role: 'ADMIN',
    status: 'ACTIVE',
    country: 'India',
    token: 'demo-admin-token',
    isDemo: true,
  },
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    const raw = localStorage.getItem('rp_user');
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  });

  const persist = (next: AuthUser | null) => {
    setUser(next);
    if (next) {
      localStorage.setItem('rp_user', JSON.stringify(next));
      localStorage.setItem('rp_token', next.token);
    } else {
      localStorage.removeItem('rp_user');
      localStorage.removeItem('rp_token');
    }
  };

  const loginWithSso = async (email: string) => {
    try {
      const res = await authApi.ssoLogin(email);
      persist({ ...res, isDemo: false });
      return { ok: true, demo: false };
    } catch {
      return {
        ok: false,
        error: 'Could not reach the backend SSO endpoint (localhost:8060). Use Demo Mode below to preview the UI.',
      };
    }
  };

  const loginDemo = (role: UserRole) => {
    persist(DEMO_USERS_BY_ROLE[role]);
  };

  const switchRole = (role: UserRole) => {
    if (!user) return;
    if (user.isDemo) {
      persist(DEMO_USERS_BY_ROLE[role]);
    } else {
      persist({ ...user, role });
    }
  };

  const logout = useCallback(() => persist(null), []);

  useEffect(() => {
    const onUnauthorized = () => logout();
    window.addEventListener('rp:unauthorized', onUnauthorized);
    return () => window.removeEventListener('rp:unauthorized', onUnauthorized);
  }, [logout]);

  return (
    <AuthContext.Provider value={{ user, loginWithSso, loginDemo, switchRole, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
