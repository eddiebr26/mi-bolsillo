import { Landmark, Sparkles, Wallet } from "lucide-react";
import { PremiumStatCard } from "@/components/ui/PremiumStatCard";

type StatsGridProps = {
  income: number;
  expense: number;
  balance: number;
};

export function StatsGrid({ income, expense, balance }: StatsGridProps) {
  return (
    <section className="mt-6 grid gap-4 md:grid-cols-3">
      <PremiumStatCard
        title="Ingresos"
        value={`RD$${income.toLocaleString("es-DO")}`}
        hint="Total entrante"
        icon={<Wallet size={20} />}
        trend="↑ 12%"
        tone="green"
      />

      <PremiumStatCard
        title="Gastos"
        value={`RD$${expense.toLocaleString("es-DO")}`}
        hint="Total saliente"
        icon={<Sparkles size={20} />}
        trend="↓ 4%"
        tone="red"
      />

      <PremiumStatCard
        title="Ahorros"
        value={`RD$${Math.max(balance, 0).toLocaleString("es-DO")}`}
        hint="Reserva disponible"
        icon={<Landmark size={20} />}
        trend="↑ 8%"
        tone="blue"
      />
    </section>
  );
}