import { createContext, useContext, useState, type ReactNode, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import type { JwtPayload } from 'jwt-decode';
import api from '../api/api';
import { me as fetchMe } from '../api/auth';
import { queryClient } from '../utils/queryClient';

export type User = {
  id: number;
  email: string;
  name?: string;
  first_name?: string;
  last_name?: string;
  full_name?: string;
  phone?: string;
  role: 'customer' | 'worker' | 'admin';
  profile_photo?: string | null;
  profile_image?: string | null;
  bio?: string;
  wallet_balance?: number;
  withdrawn_amount?: number;
  company_name?: string;
  employer_profile?: {
    company_address?: string;
    business_type?: string;
  };
};

type AuthContextType = {
  user: User | null;
  role: 'customer' | 'worker' | 'admin' | null;
  accessToken: string | null;
  refreshToken: string | null;
  login: (email: string, password: string) => Promise<User>;
  register: (data: any) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  updateWalletBalance: (amountToAdd: number) => Promise<number>;
  updateUserProfile: (data: Partial<User>) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [accessToken, setAccessToken] = useState<string | null>(localStorage.getItem('accessToken'));
  const [refreshToken, setRefreshToken] = useState<string | null>(localStorage.getItem('refreshToken'));

  const getUserStorageKey = (email: string) => `workmatch_user_${email.toLowerCase().trim()}`;
  const getWalletKey = (email: string) => `workmatch_wallet_${email.toLowerCase().trim()}`;

  // Initialize user from local storage or default customer profile
  const [user, setUser] = useState<User | null>(() => {
    const activeEmail = localStorage.getItem('workmatch_active_email') || 'vignesh@workmatch.com';
    const savedUser = localStorage.getItem(getUserStorageKey(activeEmail));
    if (savedUser) {
      try {
        return JSON.parse(savedUser);
      } catch (e) {
        // Fallthrough
      }
    }
    const savedBalance = localStorage.getItem(getWalletKey(activeEmail));
    return {
      id: 1,
      email: activeEmail,
      name: activeEmail.split('@')[0],
      full_name: activeEmail.split('@')[0],
      role: 'customer',
      wallet_balance: savedBalance ? parseFloat(savedBalance) : (activeEmail.includes('vignesh') ? 1450 : 0),
    };
  });

  const decodeToken = (token: string): User | null => {
    try {
      const payload = jwtDecode<JwtPayload & { role?: string; email?: string; name?: string }>(token);
      const email = payload.email || 'vignesh@workmatch.com';
      const userKey = getUserStorageKey(email);
      const saved = localStorage.getItem(userKey);
      if (saved) {
        try { return JSON.parse(saved); } catch (e) {}
      }
      return {
        id: (payload.sub || payload as any).user_id as number,
        email: email,
        name: payload.name || email.split('@')[0],
        role: (payload.role === 'worker' ? 'worker' : 'customer') as any,
        wallet_balance: email.includes('vignesh') ? 1450 : 0,
      };
    } catch (e) {
      return null;
    }
  };

  const syncUserToLocalStorage = (updatedUser: User) => {
    if (!updatedUser.email) return;
    const userKey = getUserStorageKey(updatedUser.email);
    const walletKey = getWalletKey(updatedUser.email);
    localStorage.setItem('workmatch_active_email', updatedUser.email.toLowerCase());
    localStorage.setItem(userKey, JSON.stringify(updatedUser));
    if (updatedUser.wallet_balance !== undefined) {
      localStorage.setItem(walletKey, updatedUser.wallet_balance.toString());
    }
    window.dispatchEvent(new Event('workmatch_user_updated'));
  };

  const refreshUser = async () => {
    try {
      const res = await fetchMe();
      if (res.data) {
        const email = res.data.email || user?.email || 'vignesh@workmatch.com';
        const userKey = getUserStorageKey(email);
        const existingLocal = localStorage.getItem(userKey);
        const parsedLocal = existingLocal ? JSON.parse(existingLocal) : null;

        const mergedUser = {
          ...parsedLocal,
          ...res.data,
          wallet_balance: res.data.wallet_balance ?? parsedLocal?.wallet_balance ?? (email.includes('vignesh') ? 1450 : 0),
        };
        setUser(mergedUser);
        syncUserToLocalStorage(mergedUser);
      }
    } catch (err) {
      console.warn('Could not fetch user profile details:', err);
    }
  };

  // Load user from existing token on mount and setup background polling
  useEffect(() => {
    if (accessToken) {
      const decoded = decodeToken(accessToken);
      if (decoded && (!user || user.email !== decoded.email)) {
        setUser(decoded);
      }
      refreshUser();

      // Poll user profile every 6 seconds to update wallet balance in real-time
      const interval = setInterval(() => {
        refreshUser();
      }, 6000);
      return () => clearInterval(interval);
    }
  }, [accessToken]);

  const updateWalletBalance = async (amountToAdd: number): Promise<number> => {
    const currentBalance = user?.wallet_balance !== undefined ? user.wallet_balance : (user?.email?.includes('vignesh') ? 1450 : 0);
    const newBalance = currentBalance + amountToAdd;

    const updatedUser: User = {
      ...(user || { id: 1, email: 'vignesh@workmatch.com', role: 'customer' }),
      wallet_balance: newBalance,
    };

    setUser(updatedUser);
    syncUserToLocalStorage(updatedUser);

    try {
      await api.patch('/auth/me/', { wallet_balance: newBalance });
    } catch (err) {
      console.warn('Backend patch failed, wallet balance updated locally:', err);
    }

    return newBalance;
  };

  const updateUserProfile = async (data: Partial<User>) => {
    const updatedUser: User = {
      ...(user || { id: 1, email: 'vignesh@workmatch.com', role: 'customer' }),
      ...data,
    };

    setUser(updatedUser);
    syncUserToLocalStorage(updatedUser);

    try {
      await api.patch('/auth/me/', data);
    } catch (err) {
      console.warn('Backend patch failed, user profile updated locally:', err);
    }
  };

  const login = async (email: string, password: string): Promise<User> => {
    // Clear cache from any previous user sessions
    queryClient.clear();

    const response = await api.post('/auth/login/', { email, password });
    
    const tokens = response.data.tokens || response.data;
    const access = tokens.access || tokens.accessToken;
    const refresh = tokens.refresh || tokens.refreshToken;

    if (access) {
      localStorage.setItem('accessToken', access);
      setAccessToken(access);
    }
    if (refresh) {
      localStorage.setItem('refreshToken', refresh);
      setRefreshToken(refresh);
    }

    const userKey = getUserStorageKey(email);
    const saved = localStorage.getItem(userKey);
    const parsedSaved = saved ? JSON.parse(saved) : null;

    const userData: User = {
      ...parsedSaved,
      ...(response.data.user || decodeToken(access) || {
        id: Date.now(),
        email,
        name: email.split('@')[0],
        role: 'customer',
        wallet_balance: email.includes('vignesh') ? 1450 : 0,
      })
    };

    setUser(userData);
    syncUserToLocalStorage(userData);
    return userData;
  };

  const register = async (data: any): Promise<User> => {
    // Clear cache from any previous user sessions
    queryClient.clear();

    const response = await api.post('/auth/register/', data);
    
    const tokens = response.data.tokens || response.data;
    const access = tokens?.access;
    const refresh = tokens?.refresh;

    if (access) {
      localStorage.setItem('accessToken', access);
      setAccessToken(access);
    }
    if (refresh) {
      localStorage.setItem('refreshToken', refresh);
      setRefreshToken(refresh);
    }

    const email = data.email || 'customer@workmatch.com';
    const userData: User = response.data.user || {
      id: Date.now(),
      email: email,
      name: data.name || email.split('@')[0],
      role: data.role || 'customer',
      wallet_balance: 0,
    };

    setUser(userData);
    syncUserToLocalStorage(userData);
    return userData;
  };

  const logout = () => {
    // Clear React Query cache so the next user doesn't see this user's data
    queryClient.clear();

    const currentRefresh = localStorage.getItem('refreshToken');
    if (currentRefresh) {
      api.post('/auth/logout/', { refresh: currentRefresh }).catch(() => {});
    }
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);
  };

  const role = user?.role || (accessToken ? decodeToken(accessToken)?.role || null : null);

  const value: AuthContextType = {
    user,
    role,
    accessToken,
    refreshToken,
    login,
    register,
    logout,
    refreshUser,
    updateWalletBalance,
    updateUserProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

