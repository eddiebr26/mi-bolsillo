"use client";

import { Loader2 } from "lucide-react";

export function LoadingScreen() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#07111f] px-4 text-white">
      <div className="flex flex-col items-center gap-4 rounded-[32px] border border-white/10 bg-slate-900/80 px-8 py-8 shadow-[0_18px_45px_rgba(0,0,0,0.25)]">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-300" />
        <div className="text-center">
          <p className="text-lg font-semibold">Verificando sesión</p>
          <p className="mt-1 text-sm text-slate-400">Un momento, estamos preparando tu experiencia.</p>
        </div>
      </div>
    </main>
  );
}
