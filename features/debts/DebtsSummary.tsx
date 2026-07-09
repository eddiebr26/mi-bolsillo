"use client";

import { AlertCircle, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import type { Debt } from "@/types/debt";

interface DebtsSummaryProps {
  debts: Debt[];
  onAddDebt: () => void;
}

export function DebtsSummary({ debts, onAddDebt }: DebtsSummaryProps) {
  const iOwe = debts.filter((debt) => debt.kind === "i_owe");
  const theyOweMe = debts.filter((debt) => debt.kind === "they_owe_me");
  const nextDue = [...debts].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())[0];

  const totalIOwe = iOwe.reduce((sum, debt) => sum + debt.amount - debt.paidAmount, 0);
  const totalTheyOweMe = theyOweMe.reduce((sum, debt) => sum + debt.amount - debt.paidAmount, 0);

  return (
    <section className="rounded-[28px] border border-white/10 bg-slate-900/70 p-5 shadow-[0_18px_45px_rgba(0,0,0,0.25)]">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-400">Deudas</p>
          <h3 className="text-lg font-semibold text-white">Tu panorama de pagos</h3>
        </div>
        <button
          type="button"
          onClick={onAddDebt}
          className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-300"
        >
          + Agregar deuda
        </button>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <div className="rounded-2xl border border-rose-400/20 bg-rose-500/10 p-4">
          <div className="flex items-center gap-2 text-sm text-rose-300">
            <ArrowDownLeft size={16} />
            <span>Total que debo</span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-white">RD${totalIOwe.toLocaleString("es-DO")}</p>
        </div>
        <div className="rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4">
          <div className="flex items-center gap-2 text-sm text-emerald-300">
            <ArrowUpRight size={16} />
            <span>Total que me deben</span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-white">RD${totalTheyOweMe.toLocaleString("es-DO")}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <AlertCircle size={16} />
            <span>Próximo vencimiento</span>
          </div>
          <p className="mt-2 text-lg font-semibold text-white">{nextDue ? nextDue.person : "Sin deudas"}</p>
          <p className="text-sm text-slate-400">{nextDue ? nextDue.dueDate : "—"}</p>
        </div>
      </div>
    </section>
  );
}
