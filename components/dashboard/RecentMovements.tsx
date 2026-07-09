import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { MovementItem } from "@/types";

interface RecentMovementsProps {
  items: MovementItem[];
}

export function RecentMovements({ items }: RecentMovementsProps) {
  return (
    <section className="rounded-[28px] border border-white/10 bg-slate-900/70 p-5 shadow-[0_18px_45px_rgba(0,0,0,0.25)]">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-400">Últimos movimientos</p>
          <h3 className="text-lg font-semibold text-white">Tu flujo reciente</h3>
        </div>
        <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-sm font-medium text-emerald-300">
          Hoy
        </span>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/70 px-3 py-3">
            <div className="flex items-center gap-3">
              <div className={`rounded-2xl p-2 ${item.type === "income" ? "bg-emerald-500/15 text-emerald-300" : "bg-rose-500/15 text-rose-300"}`}>
                {item.type === "income" ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
              </div>
              <div>
                <p className="font-medium text-white">{item.title}</p>
                <p className="text-sm text-slate-400">{item.category}</p>
              </div>
            </div>
            <div className="text-right">
              <p className={`font-semibold ${item.type === "income" ? "text-emerald-300" : "text-rose-300"}`}>
                {item.amount}
              </p>
              <p className="text-sm text-slate-500">{item.date}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
