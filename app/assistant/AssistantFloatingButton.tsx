"use client";

import Link from "next/link";
import { Bot } from "lucide-react";

export function AssistantFloatingButton() {
  return (
    <Link
      href="/assistant"
      aria-label="Abrir asistente financiero Bolsi"
      className="fixed bottom-24 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full border border-emerald-300/30 bg-emerald-500 text-slate-950 shadow-[0_15px_40px_rgba(16,185,129,0.35)] transition hover:scale-105 hover:bg-emerald-400"
    >
      <Bot size={24} />
    </Link>
  );
}