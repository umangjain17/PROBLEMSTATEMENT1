import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AuthResponse } from '../types.js';
import { api, authStorage } from '../services/api.js';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (college_id: string, password: string) => Promise<void>;
  signup: (name: string, college_id: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  quickSwitchUser: (collegeId: string) => Promise<void>;
  demoUsers: User[];
  authModalOpen: boolean;
  authModalMode: 'login' | 'signup';
  openAuthModal: (mode?: 'login' | 'signup') => void;
  closeAuthModal: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => authStorage.getUser());
  const [token, setToken] = useState<string | null>(() => authStorage.getToken());
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [demoUsers, setDemoUsers] = useState<User[]>([]);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');

  const fetchDemoUsers = async () => {
    try {
      const res = await api.getDemoAccounts();
      setDemoUsers(res.users);
    } catch (e) {
      console.warn('Failed to load demo accounts', e);
    }
  };

  const refreshUser = async () => {
    const savedToken = authStorage.getToken();
    if (!savedToken) {
      setUser(null);
      setToken(null);
      setIsLoading(false);
      return;
    }

    try {
      const res = await api.getMe();
      setUser(res.user);
      setToken(savedToken);
      authStorage.setSession(savedToken, res.user);
    } catch (err) {
      console.warn('Session expired or invalid, clearing local session');
      authStorage.clearSession();
      setUser(null);
      setToken(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
    fetchDemoUsers();
  }, []);

  const login = async (college_id: string, password: string) => {
    const res: AuthResponse = await api.login(college_id, password);
    setUser(res.user);
    setToken(res.token);
    setAuthModalOpen(false);
  };

  const signup = async (name: string, college_id: string, email: string, password: string) => {
    const res: AuthResponse = await api.signup(name, college_id, email, password);
    setUser(res.user);
    setToken(res.token);
    setAuthModalOpen(false);
    fetchDemoUsers();
  };

  const logout = () => {
    authStorage.clearSession();
    setUser(null);
    setToken(null);
  };

  const quickSwitchUser = async (collegeId: string) => {
    await login(collegeId, 'password123');
  };

  const openAuthModal = (mode: 'login' | 'signup' = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setAuthModalOpen(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        signup,
        logout,
        quickSwitchUser,
        demoUsers,
        authModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
