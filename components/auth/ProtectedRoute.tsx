"use client";

import type { ReactNode } from "react";
import { AuthScreen } from "@/features/auth/AuthScreen";
import { useAuth } from "@/hooks/useAuth";

type ProtectedRouteProps = {
  children: ReactNode;
};

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#07111f] text-white">
        Cargando Mi Bolsillo...
      </main>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return <>{children}</>;
}