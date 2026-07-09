import { AppCard } from "@/components/ui/AppCard";
import { Badge } from "@/components/ui/Badge";

type MonthlyProgressProps = {
  income: number;
  expenses: number;
  debts: number;
  goals: number;
};

export function MonthlyProgress({
  income,
  expenses,
  debts,
  goals,
}: MonthlyProgressProps) {
  const items = [
    {
      label: "Ingresos",
      value: `RD$${income.toLocaleString("es-DO")}`,
      trend: "↑ +12%",
      emoji: "💵",
      color: "text-emerald-300",
    },
    {
      label: "Gastos",
      value: `RD$${expenses.toLocaleString("es-DO")}`,
      trend: "↓ -4%",
      emoji: "💸",
      color: "text-red-300",
    },
    {
      label: "Metas",
      value: `${goals} activas`,
      trend: "🎯",
      emoji: "🎯",
      color: "text-sky-300",
    },
    {
      label: "Deudas",
      value: `RD$${debts.toLocaleString("es-DO")}`,
      trend: debts > 0 ? "👀" : "✅",
      emoji: "💳",
      color: debts > 0 ? "text-orange-300" : "text-emerald-300",
    },
  ];

  return (
    <AppCard>
      <Badge>Progreso mensual</Badge>

      <h3 className="mt-3 text-xl font-bold text-white">
        Tu mes en movimiento
      </h3>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-white/10 bg-white/5 p-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-2xl">{item.emoji}</span>
              <span className={`text-sm font-bold ${item.color}`}>
                {item.trend}
              </span>
            </div>

            <p className="mt-3 text-sm text-slate-400">{item.label}</p>
            <p className="mt-1 text-lg font-black text-white">{item.value}</p>
          </div>
        ))}
      </div>

      <p className="mt-4 text-sm text-slate-300">
        🐷 Bolsi dice: mientras más registras, más claro se ve tu camino.
      </p>
    </AppCard>
  );
}