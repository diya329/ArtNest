import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { apiRequest, setMemoryAuthToken } from '../lib/api';
import type { Profile } from '../types/artnest';

interface AuthMeResponse {
  user: Profile | null;
  demoMode: boolean;
  supabaseConfigured: boolean;
  adminClaimRequired: boolean;
}

interface AuthActionResponse {
  token: string;
  user: Profile;
}

interface AuthContextValue {
  user: Profile | null;
  loading: boolean;
  demoMode: boolean;
  supabaseConfigured: boolean;
  adminClaimRequired: boolean;
  refreshAuth: () => Promise<void>;
  loginParent: (email: string, password: string) => Promise<Profile>;
  registerParent: (payload: {
    fullName: string;
    email: string;
    password: string;
    consentAccepted: boolean;
  }) => Promise<Profile>;
  loginDemoParent: (profileId: string) => Promise<Profile>;
  claimAdmin: (password: string) => Promise<Profile>;
  loginAdmin: (password: string) => Promise<Profile>;
  logout: () => Promise<void>;
  setUserProfile: (profile: Profile) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [demoMode, setDemoMode] = useState(true);
  const [supabaseConfigured, setSupabaseConfigured] = useState(false);
  const [adminClaimRequired, setAdminClaimRequired] = useState(false);

  const refreshAuth = useCallback(async () => {
    try {
      const data = await apiRequest<AuthMeResponse>('/api/auth/me');
      setUser(data.user);
      setDemoMode(data.demoMode);
      setSupabaseConfigured(data.supabaseConfigured);
      setAdminClaimRequired(data.adminClaimRequired);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshAuth();
  }, [refreshAuth]);

  const loginParent = useCallback(async (email: string, password: string) => {
    const res = await apiRequest<AuthActionResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setMemoryAuthToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const registerParent = useCallback(
    async (payload: { fullName: string; email: string; password: string; consentAccepted: boolean }) => {
      const res = await apiRequest<AuthActionResponse>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setMemoryAuthToken(res.token);
      setUser(res.user);
      return res.user;
    },
    []
  );

  const loginDemoParent = useCallback(async (profileId: string) => {
    const res = await apiRequest<AuthActionResponse>('/api/auth/demo-parent', {
      method: 'POST',
      body: JSON.stringify({ profileId }),
    });
    setMemoryAuthToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const claimAdmin = useCallback(async (password: string) => {
    const res = await apiRequest<AuthActionResponse>('/api/auth/admin-claim', {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
    setMemoryAuthToken(res.token);
    setUser(res.user);
    setAdminClaimRequired(false);
    return res.user;
  }, []);

  const loginAdmin = useCallback(async (password: string) => {
    const res = await apiRequest<AuthActionResponse>('/api/auth/admin-login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
    setMemoryAuthToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } finally {
      setMemoryAuthToken(null);
      setUser(null);
    }
  }, []);

  const setUserProfile = useCallback((profile: Profile) => {
    setUser(profile);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        demoMode,
        supabaseConfigured,
        adminClaimRequired,
        refreshAuth,
        loginParent,
        registerParent,
        loginDemoParent,
        claimAdmin,
        loginAdmin,
        logout,
        setUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
