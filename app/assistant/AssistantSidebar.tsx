"use client";

import Link from "next/link";
import {
  History,
  WalletCards,
} from "lucide-react";

import { AppCard } from "@/components/ui/AppCard";

type AssistantSidebarProps = {
  balance: number;
  savingsRate: number;
  debtsToPay: number;
  score: number;
  isSending: boolean;
  hasUser: boolean;
  quickQuestions: string[];
  onSubmit: (value: string) => Promise<void>;
};

const currencyFormatter = new Intl.NumberFormat("es-DO", {
  style: "currency",
  currency: "DOP",
  maximumFractionDigits: 0,
});

export function AssistantSidebar({
  balance,
  savingsRate,
  debtsToPay,
  score,
  isSending,
  hasUser,
  quickQuestions,
  onSubmit,
}: AssistantSidebarProps) {
  return (
    <div className="space-y-6">
      <AppCard>
        <div className="flex items-center gap-3">
          <WalletCards
            size={20}
            className="text-emerald-300"
          />

          <h2 className="font-black">
            Resumen actual
          </h2>
        </div>

        <div className="mt-5 space-y-4">
          <Metric
            label="Balance"
            value={currencyFormatter.format(balance)}
          />

          <Metric
            label="Ahorro"
            value={`${savingsRate}%`}
          />

          <Metric
            label="Deudas"
            value={currencyFormatter.format(debtsToPay)}
          />

          <Metric
            label="Score"
            value={`${score}/1000`}
          />
        </div>
      </AppCard>

      <AppCard>
        <p className="font-black">
          Preguntas rápidas
        </p>

        <div className="mt-4 space-y-2">
          {quickQuestions.map((item) => (
            <button
              key={item}
              type="button"
              disabled={isSending || !hasUser}
              onClick={() => void onSubmit(item)}
              className="w-full rounded-2xl border border-white/10 bg-slate-950/60 p-3 text-left text-sm text-slate-300 transition hover:border-emerald-400/30 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {item}
            </button>
          ))}
        </div>
      </AppCard>

      <Link
        href="/assistant/actions"
        className="flex items-center justify-center gap-2 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500/15"
      >
        <History size={17} />
        Ver historial de acciones
      </Link>
    </div>
  );
}

function Metric({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm text-slate-500">
        {label}
      </span>

      <span className="font-black text-white">
        {value}
      </span>
    </div>
  );
}