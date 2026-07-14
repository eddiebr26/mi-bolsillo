"use client";

import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  auth,
  isFirebaseConfigured,
} from "@/lib/firebase/firebase";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  error: string | null;
  isConfigured: boolean;

  signUpWithEmail: (
    email: string,
    password: string
  ) => Promise<void>;

  signInWithEmail: (
    email: string,
    password: string,
    rememberMe?: boolean
  ) => Promise<void>;

  signInWithGoogle: (
    rememberMe?: boolean
  ) => Promise<void>;

  resetPassword: (
    email: string
  ) => Promise<void>;

  signOutUser: () => Promise<void>;

  clearError: () => void;
};

export const AuthContext =
  createContext<AuthContextValue | undefined>(
    undefined
  );

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] =
    useState<User | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      setError(
        "Firebase no está configurado correctamente."
      );
      return;
    }

    return onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser);
        setError(null);
        setLoading(false);
      },
      (authError) => {
        setError(
          getAuthenticationErrorMessage(
            authError
          )
        );
        setLoading(false);
      }
    );
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const configurePersistence =
    useCallback(
      async (
        rememberMe: boolean
      ): Promise<void> => {
        if (!auth) {
          throw new Error(
            "Firebase no está configurado."
          );
        }

        await setPersistence(
          auth,
          rememberMe
            ? browserLocalPersistence
            : browserSessionPersistence
        );
      },
      []
    );

  const signInWithEmail = useCallback(
    async (
      email: string,
      password: string,
      rememberMe = true
    ): Promise<void> => {
      if (!auth) {
        throw new Error(
          "Firebase no está configurado."
        );
      }

      setError(null);

      try {
        await configurePersistence(
          rememberMe
        );

        await signInWithEmailAndPassword(
          auth,
          email.trim().toLowerCase(),
          password
        );
      } catch (authError) {
        const message =
          getAuthenticationErrorMessage(
            authError
          );

        setError(message);
        throw new Error(message);
      }
    },
    [configurePersistence]
  );

  const signUpWithEmail = useCallback(
    async (
      email: string,
      password: string
    ): Promise<void> => {
      if (!auth) {
        throw new Error(
          "Firebase no está configurado."
        );
      }

      setError(null);

      try {
        await configurePersistence(true);

        await createUserWithEmailAndPassword(
          auth,
          email.trim().toLowerCase(),
          password
        );
      } catch (authError) {
        const message =
          getAuthenticationErrorMessage(
            authError
          );

        setError(message);
        throw new Error(message);
      }
    },
    [configurePersistence]
  );

  const signInWithGoogle = useCallback(
    async (
      rememberMe = true
    ): Promise<void> => {
      if (!auth) {
        throw new Error(
          "Firebase no está configurado."
        );
      }

      setError(null);

      try {
        await configurePersistence(
          rememberMe
        );

        const provider =
          new GoogleAuthProvider();

        provider.setCustomParameters({
          prompt: "select_account",
        });

        await signInWithPopup(
          auth,
          provider
        );
      } catch (authError) {
        const message =
          getAuthenticationErrorMessage(
            authError
          );

        setError(message);
        throw new Error(message);
      }
    },
    [configurePersistence]
  );

  const resetPassword = useCallback(
    async (
      email: string
    ): Promise<void> => {
      if (!auth) {
        throw new Error(
          "Firebase no está configurado."
        );
      }

      setError(null);

      try {
        await sendPasswordResetEmail(
          auth,
          email.trim().toLowerCase()
        );
      } catch (authError) {
        const message =
          getAuthenticationErrorMessage(
            authError
          );

        setError(message);
        throw new Error(message);
      }
    },
    []
  );

  const signOutUser = useCallback(
    async (): Promise<void> => {
      if (!auth) {
        return;
      }

      setError(null);
      await signOut(auth);
    },
    []
  );

  const value =
    useMemo<AuthContextValue>(
      () => ({
        user,
        loading,
        error,
        isConfigured:
          isFirebaseConfigured,
        signUpWithEmail,
        signInWithEmail,
        signInWithGoogle,
        resetPassword,
        signOutUser,
        clearError,
      }),
      [
        user,
        loading,
        error,
        signUpWithEmail,
        signInWithEmail,
        signInWithGoogle,
        resetPassword,
        signOutUser,
        clearError,
      ]
    );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

function getAuthenticationErrorMessage(
  error: unknown
): string {
  const message =
    error instanceof Error
      ? error.message
      : String(error);

  if (
    message.includes(
      "auth/invalid-credential"
    ) ||
    message.includes(
      "auth/wrong-password"
    ) ||
    message.includes(
      "auth/user-not-found"
    )
  ) {
    return "El correo o la contraseña no son correctos.";
  }

  if (
    message.includes(
      "auth/email-already-in-use"
    )
  ) {
    return "Ya existe una cuenta con este correo.";
  }

  if (
    message.includes(
      "auth/popup-closed-by-user"
    )
  ) {
    return "Cerraste la ventana de Google antes de completar el acceso.";
  }

  if (
    message.includes(
      "auth/popup-blocked"
    )
  ) {
    return "El navegador bloqueó la ventana de Google.";
  }

  if (
    message.includes(
      "auth/unauthorized-domain"
    )
  ) {
    return "Este dominio no está autorizado en Firebase Authentication.";
  }

  if (
    message.includes(
      "auth/operation-not-allowed"
    )
  ) {
    return "Este método de inicio de sesión no está habilitado en Firebase.";
  }

  if (
    message.includes(
      "auth/network-request-failed"
    )
  ) {
    return "No se pudo conectar. Revisa tu internet.";
  }

  return "No se pudo completar la autenticación.";
}