"use client";

import { Dashboard } from "@/components/dashboard/Dashboard";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { AuthScreen } from "@/features/auth/AuthScreen";
import { useAuth } from "@/hooks/useAuth";

export default function Home() {
  return (
    <AuthProvider>
      <HomeContent />
    </AuthProvider>
  );
}

function HomeContent() {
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

  return (
    <main className="min-h-screen bg-[#07111f] px-4 text-white">
      <Dashboard />
    </main>
  );
}