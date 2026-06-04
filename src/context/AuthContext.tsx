'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { User, AuthState, LoginCredentials, SignupData } from '@/types';

const API_URL = 'http://localhost:3002/api';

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

function mapDbUserToUser(dbUser: any): User {
  return {
    userId: dbUser.id,
    name: dbUser.name || '',
    username: dbUser.username || '',
    email: dbUser.email || '',
    phone: dbUser.phone || '',
    profileImage: dbUser.profileImage || '',
    bio: dbUser.bio || '',
    duressPin: dbUser.duressPin || undefined,
    appPin: dbUser.appPin || undefined,
    role: dbUser.role || 'user',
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
    createdAt: dbUser.createdAt || new Date().toISOString(),
    lastLogin: new Date().toISOString(),
    isOnline: true,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    appPin: null,
    isLoading: true,
    isAuthenticated: false,
    isUnlocked: false,
    isDuressMode: false,
    error: null,
  });

  useEffect(() => {
    const checkAuth = async () => {
      const storedUserId = localStorage.getItem('lifevault_user_id');
      const storedPin = localStorage.getItem('lifevault_app_pin');
      const sessionUnlocked = sessionStorage.getItem('lifevault_unlocked') === 'true';
      const sessionDuress = sessionStorage.getItem('lifevault_duress') === 'true';

      if (storedUserId) {
        try {
          const res = await fetch(`${API_URL}/users/${storedUserId}`);
          if (res.ok) {
            const data = await res.json();
            if (data.success && data.data) {
              const userObj = mapDbUserToUser(data.data);
              setState({
                user: userObj,
                appPin: storedPin,
                isLoading: false,
                isAuthenticated: true,
                isUnlocked: sessionUnlocked,
                isDuressMode: sessionDuress,
                error: null,
              });
              return;
            }
          }
          // User not found in DB — clear stale auth
          localStorage.removeItem('lifevault_user_id');
          localStorage.removeItem('lifevault_app_pin');
        } catch (e) {
          console.error('Failed to fetch user from DB:', e);
        }
      }

      setState({
        user: null,
        appPin: null,
        isLoading: false,
        isAuthenticated: false,
        isUnlocked: false,
        isDuressMode: false,
        error: null,
      });
    };

    // Slight delay to show loading state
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

    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emailOrUsername: credentials.emailOrUsername,
          password: credentials.password,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setState(prev => ({
          ...prev,
          isLoading: false,
          error: data.error || 'Login failed',
        }));
        return;
      }

      const userObj = mapDbUserToUser(data.data);

      localStorage.setItem('lifevault_user_id', userObj.userId);
      sessionStorage.setItem('lifevault_unlocked', 'true');

      setState({
        user: userObj,
        appPin: userObj.appPin || localStorage.getItem('lifevault_app_pin'),
        isLoading: false,
        isAuthenticated: true,
        isUnlocked: true,
        isDuressMode: false,
        error: null,
      });
    } catch (e) {
      console.error('Login error:', e);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Network error. Is the server running?',
      }));
    }
  }, []);

  const signup = useCallback(async (data: SignupData) => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const res = await fetch(`${API_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.fullName || data.username || 'User',
          username: data.username,
          email: data.email,
          phone: data.phone || null,
          password: data.password,
        }),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        setState(prev => ({
          ...prev,
          isLoading: false,
          error: result.error || 'Signup failed',
        }));
        return;
      }

      const userObj = mapDbUserToUser(result.data);

      localStorage.setItem('lifevault_user_id', userObj.userId);
      sessionStorage.setItem('lifevault_unlocked', 'true');

      setState({
        user: userObj,
        appPin: null,
        isLoading: false,
        isAuthenticated: true,
        isUnlocked: true,
        isDuressMode: false,
        error: null,
      });
    } catch (e) {
      console.error('Signup error:', e);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Network error. Is the server running?',
      }));
    }
  }, []);

  const logout = useCallback(async () => {
    localStorage.removeItem('lifevault_user_id');
    localStorage.removeItem('lifevault_app_pin');
    sessionStorage.removeItem('lifevault_unlocked');
    sessionStorage.removeItem('lifevault_duress');
    setState({
      user: null,
      appPin: null,
      isLoading: false,
      isAuthenticated: false,
      isUnlocked: false,
      isDuressMode: false,
      error: null,
    });
  }, []);

  const updateProfile = useCallback(async (data: Partial<User>) => {
    setState(prev => {
      if (!prev.user) return prev;
      const updatedUser = { ...prev.user, ...data };
      return { ...prev, user: updatedUser };
    });

    const userId = state.user?.userId;
    if (!userId) return;

    try {
      await fetch(`${API_URL}/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
    } catch (e) {
      console.error('Failed to update DB:', e);
    }
  }, [state.user?.userId]);

  const setAppPin = useCallback(async (pin: string) => {
    localStorage.setItem('lifevault_app_pin', pin);
    setState(prev => ({ ...prev, appPin: pin }));

    const userId = state.user?.userId;
    if (!userId) return;

    try {
      await fetch(`${API_URL}/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appPin: pin }),
      });
    } catch (e) {
      console.error('Failed to update appPin in DB:', e);
    }
  }, [state.user?.userId]);

  const unlockApp = useCallback((pin: string) => {
    const userDuressPin = state.user?.duressPin;

    if (state.appPin === pin) {
      sessionStorage.setItem('lifevault_unlocked', 'true');
      sessionStorage.setItem('lifevault_duress', 'false');
      setState(prev => ({ ...prev, isUnlocked: true, isDuressMode: false }));
      return true;
    }

    if (userDuressPin && userDuressPin === pin) {
      sessionStorage.setItem('lifevault_unlocked', 'true');
      sessionStorage.setItem('lifevault_duress', 'true');
      setState(prev => ({ ...prev, isUnlocked: true, isDuressMode: true }));
      return true;
    }

    return false;
  }, [state.appPin, state.user]);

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
