"use client";

import { useEffect, useState } from "react";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { AuthScreen } from "@/features/auth/AuthScreen";

export default function Home() {
  const [isGuest, setIsGuest] = useState<boolean | null>(null);

  useEffect(() => {
    const guest = localStorage.getItem("mi-bolsillo-demo-user");
    setIsGuest(Boolean(guest));
  }, []);

  if (isGuest === null) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#07111f] text-white">
        Cargando Mi Bolsillo...
      </main>
    );
  }

  if (isGuest) {
    return (
      <main className="min-h-screen bg-[#07111f] px-4 text-white">
        <Dashboard />
      </main>
    );
  }

  return <AuthScreen />;
}