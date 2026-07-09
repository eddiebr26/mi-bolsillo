"use client";

import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  GoogleAuthProvider,
  type User,
} from "firebase/auth";
import { createContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { auth, isFirebaseConfigured } from "@/lib/firebase/firebase";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  error: string | null;
  isConfigured: boolean;
  signUpWithEmail: (email: string, password: string) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  clearError: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!auth) {
      setUser(null);
      setLoading(false);
      setError("Firebase no está configurado todavía. Añade las variables de entorno en .env.local.");
      return;
    }

    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser);
        setLoading(false);
      },
      (authError) => {
        setError(authError.message ?? "No se pudo verificar la sesión.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const signUpWithEmail = async (email: string, password: string) => {
    if (!auth) {
      setError("Firebase no está configurado.");
      return;
    }

    setError(null);
    await createUserWithEmailAndPassword(auth, email, password);
  };

  const signInWithEmail = async (email: string, password: string) => {
    if (!auth) {
      setError("Firebase no está configurado.");
      return;
    }

    setError(null);
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signOutUser = async () => {
    if (!auth) {
      setError("Firebase no está configurado.");
      return;
    }

    setError(null);
    await signOut(auth);
  };

  const resetPassword = async (email: string) => {
    if (!auth) {
      setError("Firebase no está configurado.");
      return;
    }

    setError(null);
    await sendPasswordResetEmail(auth, email);
  };

  const signInWithGoogle = async () => {
    if (!auth) {
      setError("Firebase no está configurado.");
      return;
    }

    setError(null);
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const clearError = () => setError(null);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      error,
      isConfigured: isFirebaseConfigured,
      signUpWithEmail,
      signInWithEmail,
      signOutUser,
      resetPassword,
      signInWithGoogle,
      clearError,
    }),
    [user, loading, error]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
