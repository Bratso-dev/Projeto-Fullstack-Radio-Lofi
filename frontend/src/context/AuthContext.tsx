import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import { authService, BACKEND_URL } from '../services/api';
import { session } from '../services/storage';
import type { User } from '../types/radio';

WebBrowser.maybeCompleteAuthSession();

type Status = 'loading' | 'signedOut' | 'guest' | 'authenticated';

interface AuthContextType {
  status: Status;
  user: User | null;
  isAuthenticated: boolean;
  hasEntered: boolean;
  signInWithGoogle: () => Promise<void>;
  completeSignIn: (token: string) => Promise<void>;
  continueAsGuest: () => Promise<void>;
  signOut: () => Promise<void>;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/** Lê `token` tanto de `#token=` (fluxo atual do backend) quanto de `?token=`. */
export const extractToken = (url: string): { token?: string; error?: string } => {
  const [, afterHash = ''] = url.split('#');
  const [, afterQuery = ''] = url.split('#')[0].split('?');
  const params = new URLSearchParams(`${afterQuery}&${afterHash}`);
  return { token: params.get('token') ?? undefined, error: params.get('error') ?? undefined };
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [status, setStatus] = useState<Status>('loading');
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);

  const completeSignIn = useCallback(async (token: string) => {
    await session.setToken(token);
    setStatus('authenticated');
    setError(null);
    authService.getMe().then(setUser).catch(() => {});
  }, []);

  useEffect(() => {
    session.load().then(({ token, isGuest }) => {
      if (token) {
        setStatus('authenticated');
        authService.getMe().then(setUser).catch(async () => {
          // token expirado/revogado: volta para a tela de boas-vindas
          await session.clear();
          setStatus('signedOut');
        });
      } else {
        setStatus(isGuest ? 'guest' : 'signedOut');
      }
    });
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setError(null);
    if (Platform.OS === 'web') {
      window.location.href = `${BACKEND_URL}/api/auth/google`;
      return;
    }
    const redirect = Linking.createURL('auth/callback');
    const result = await WebBrowser.openAuthSessionAsync(
      `${BACKEND_URL}/api/auth/google?redirect=${encodeURIComponent(redirect)}`,
      redirect,
    );
    if (result.type !== 'success') return;
    const { token, error: authError } = extractToken(result.url);
    if (token) await completeSignIn(token);
    else setError(authError ? 'O Google recusou o login. Tente de novo.' : 'Não recebemos o token de acesso. Tente de novo.');
  }, [completeSignIn]);

  const continueAsGuest = useCallback(async () => {
    await session.setGuest();
    setStatus('guest');
  }, []);

  const signOut = useCallback(async () => {
    await authService.logout().catch(() => {});
    await session.clear();
    setUser(null);
    setStatus('signedOut');
  }, []);

  const value = useMemo<AuthContextType>(() => ({
    status,
    user,
    error,
    isAuthenticated: status === 'authenticated',
    hasEntered: status === 'authenticated' || status === 'guest',
    signInWithGoogle,
    completeSignIn,
    continueAsGuest,
    signOut,
  }), [status, user, error, signInWithGoogle, completeSignIn, continueAsGuest, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
};
