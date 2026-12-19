import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, getStoredToken, setStoredToken } from '../lib/api';
import { USER_ROLES } from '../lib/constants';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }

    try {
      const data = await api.auth.me();
      setUser(data.user || null);
      return data.user || null;
    } catch {
      setStoredToken(null);
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (credentials) => {
    const data = await api.auth.login(credentials);
    setStoredToken(data.token);
    setUser(data.user);
    return data;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await api.auth.register(payload);
    setStoredToken(data.token);
    setUser(data.user);
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      if (getStoredToken()) {
        await api.auth.logout();
      }
    } catch {
      // Clear local session even if server token already expired
    } finally {
      setStoredToken(null);
      setUser(null);
    }
  }, []);

  const updateProfile = useCallback(async (payload) => {
    const data = await api.auth.updateProfile(payload);
    setUser(data.user);
    return data;
  }, []);

  const value = useMemo(() => {
    const role = user?.role || null;
    const isAuthenticated = Boolean(user);
    const isClient = role === USER_ROLES.CLIENT;
    const isAgriculteur = role === USER_ROLES.AGRICULTEUR;
    const isAdmin = role === USER_ROLES.ADMINISTRATEUR;
    const isVerifiedFarmer = Boolean(
      isAgriculteur &&
        (user?.profil_agriculteur?.badge_verifie ||
          user?.profil_agriculteur?.statut_verification === 'VERIFIE')
    );

    return {
      user,
      role,
      loading,
      isAuthenticated,
      isClient,
      isAgriculteur,
      isAdmin,
      isVerifiedFarmer,
      login,
      register,
      logout,
      refreshUser,
      updateProfile,
    };
  }, [user, loading, login, register, logout, refreshUser, updateProfile]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth doit être utilisé dans un AuthProvider.');
  }
  return ctx;
}
