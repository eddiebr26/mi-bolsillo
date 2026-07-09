import { ArrowRightLeft } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

type BalanceCardProps = {
  balance: number;
  income: number;
  expense: number;
};

export function BalanceCard({ balance, income, expense }: BalanceCardProps) {
  return (
    <div className="rounded-[32px] border border-emerald-400/20 bg-gradient-to-br from-emerald-500 via-emerald-500 to-emerald-600 p-6 text-slate-900 shadow-[0_20px_60px_rgba(16,185,129,0.22)]">
      <div className="flex items-center justify-between">
        <div>
          <Badge>Disponible hoy</Badge>

          <h2 className="mt-2 text-4xl font-black sm:text-5xl">
            RD${balance.toLocaleString("es-DO")}
          </h2>

          <p className="mt-2 text-sm font-medium text-emerald-950/70">
            ↑ RD$3,450 este mes
          </p>
        </div>

        <div className="rounded-2xl bg-slate-900/10 p-3 text-slate-900">
          <ArrowRightLeft size={20} />
        </div>
      </div>

      <p className="mt-5 max-w-md text-sm text-slate-800/80 sm:text-base">
        🐷 Bolsi dice: Hoy tu bolsillo amaneció de buen humor. Todavía no has
        hecho ningún gasto impulsivo... sigamos así 😎
      </p>

      <div className="mt-6 grid grid-cols-3 gap-3">
        <MiniStat label="Ingresos" value={income} />
        <MiniStat label="Gastos" value={expense} />
        <MiniStat label="Balance" value={balance} />
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-white/10 p-3">
      <p className="text-xs opacity-70">{label}</p>
      <p className="mt-1 font-bold">RD${value.toLocaleString("es-DO")}</p>
    </div>
  );
}