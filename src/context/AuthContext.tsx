'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { User, AuthState, LoginCredentials, SignupData } from '@/types';

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  signup: (data: SignupData) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  setAppPin: (pin: string) => Promise<void>;
  unlockApp: (pin: string) => boolean;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// A fake demo user
const DEMO_USER: User = {
  userId: 'demo-user-123',
  name: 'Demo User',
  username: 'demouser',
  email: 'demo@example.com',
  phone: '+15550000000',
  profileImage: '',
  role: 'owner',
  settings: {
    theme: 'dark',
    notifications: {
      uploads: true,
      messages: true,
      sharedAccess: true,
      loginAlerts: true,
      deviceAlerts: true,
    },
    privacy: {
      profileVisibility: 'contacts',
      lastSeenVisible: true,
      readReceiptsEnabled: true,
    },
    twoFactorEnabled: false,
  },
  linkedUsers: [],
  createdAt: new Date().toISOString(),
  lastLogin: new Date().toISOString(),
  isOnline: true,
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    appPin: null,
    isLoading: true,
    isAuthenticated: false,
    isUnlocked: false,
    error: null,
  });

  useEffect(() => {
    const checkAuth = () => {
      const stored = localStorage.getItem('lifevault_demo_auth');
      const storedPin = localStorage.getItem('lifevault_app_pin');
      const sessionUnlocked = sessionStorage.getItem('lifevault_unlocked') === 'true';
      if (stored === 'true') {
        const storedUser = localStorage.getItem('lifevault_demo_user');
        const userObj = storedUser ? JSON.parse(storedUser) : DEMO_USER;
        setState({ user: userObj, appPin: storedPin, isLoading: false, isAuthenticated: true, isUnlocked: sessionUnlocked, error: null });
      } else {
        setState({ user: null, appPin: null, isLoading: false, isAuthenticated: false, isUnlocked: false, error: null });
      }
    };
    
    // Slight delay to mimic network request
    setTimeout(checkAuth, 500);

    // Listen for tab changes (visibility) to lock the app
    const handleVisibilityChange = () => {
      if (document.hidden) {
        sessionStorage.removeItem('lifevault_unlocked');
        setState(prev => ({ ...prev, isUnlocked: false }));
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // Accept anything!
    const userObj = {
      ...DEMO_USER,
      name: credentials.emailOrUsername,
      username: credentials.emailOrUsername.split('@')[0],
    };
    localStorage.setItem('lifevault_demo_auth', 'true');
    localStorage.setItem('lifevault_demo_user', JSON.stringify(userObj));
    setState({
      user: userObj,
      appPin: localStorage.getItem('lifevault_app_pin'),
      isLoading: false,
      isAuthenticated: true,
      isUnlocked: false, // Forces unlock on new login
      error: null,
    });
  }, []);

  const signup = useCallback(async (data: SignupData) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1200));

    // Accept anything!
    const userObj = {
      ...DEMO_USER,
      name: data.fullName || data.username || 'User',
      username: data.username || 'user',
      email: data.email,
      phone: data.phone || '',
    };
    localStorage.setItem('lifevault_demo_auth', 'true');
    localStorage.setItem('lifevault_demo_user', JSON.stringify(userObj));
    setState({
      user: userObj,
      appPin: null,
      isLoading: false,
      isAuthenticated: true,
      isUnlocked: true,
      error: null,
    });
  }, []);

  const logout = useCallback(async () => {
    localStorage.removeItem('lifevault_demo_auth');
    localStorage.removeItem('lifevault_demo_user');
    setState({
      user: null,
      appPin: null,
      isLoading: false,
      isAuthenticated: false,
      isUnlocked: false,
      error: null,
    });
  }, []);

  const updateProfile = useCallback(async (data: Partial<User>) => {
    setState(prev => {
      if (!prev.user) return prev;
      const updatedUser = {
        ...prev.user,
        ...data,
      };
      localStorage.setItem('lifevault_demo_user', JSON.stringify(updatedUser));
      return {
        ...prev,
        user: updatedUser
      };
    });
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
  }, []);

  const setAppPin = useCallback(async (pin: string) => {
    localStorage.setItem('lifevault_app_pin', pin);
    setState(prev => {
      if (prev.user) {
        const updatedUser = {
          ...prev.user,
        };
        localStorage.setItem('lifevault_demo_user', JSON.stringify(updatedUser));
      }
      return { ...prev, appPin: pin };
    });
  }, []);

  const unlockApp = useCallback((pin: string) => {
    if (state.appPin === pin) {
      sessionStorage.setItem('lifevault_unlocked', 'true');
      setState(prev => ({ ...prev, isUnlocked: true }));
      return true;
    }
    return false;
  }, [state.appPin]);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, signup, logout, updateProfile, setAppPin, unlockApp, clearError }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
