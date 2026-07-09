"use client";

import { AppCard } from "@/components/ui/AppCard";
import { Badge } from "@/components/ui/Badge";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { Movement } from "@/types/movement";

export default function ReportsPage() {
  const [movements] = useLocalStorage<Movement[]>(
    "mi-bolsillo-movements",
    []
  );

  const income = movements
    .filter((m) => m.type === "income")
    .reduce((t, m) => t + m.amount, 0);

  const expenses = movements
    .filter((m) => m.type === "expense")
    .reduce((t, m) => t + m.amount, 0);

  const balance = income - expenses;

  const savingsRate =
    income > 0 ? Math.round((balance / income) * 100) : 0;

  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-8 text-white">
      <section className="mx-auto max-w-6xl">
        <Badge>Reportes</Badge>

        <h1 className="mt-4 text-4xl font-black">
          Reporte financiero
        </h1>

        <p className="mt-2 text-slate-400">
          Resumen automático de tu actividad financiera.
        </p>

        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Ingresos"
            value={income}
            color="text-emerald-300"
          />

          <StatCard
            title="Gastos"
            value={expenses}
            color="text-red-300"
          />

          <StatCard
            title="Balance"
            value={balance}
            color="text-sky-300"
          />

          <AppCard>
            <p className="text-sm text-slate-400">
              Tasa de ahorro
            </p>

            <h2 className="mt-3 text-4xl font-black text-emerald-300">
              {savingsRate}%
            </h2>
          </AppCard>
        </div>

        <AppCard className="mt-8">
          <h2 className="text-2xl font-bold">
            Resumen
          </h2>

          <ul className="mt-6 space-y-4">
            <li className="flex justify-between">
              <span>Total movimientos</span>

              <strong>{movements.length}</strong>
            </li>

            <li className="flex justify-between">
              <span>Ingresos registrados</span>

              <strong>{movements.filter(m=>m.type==="income").length}</strong>
            </li>

            <li className="flex justify-between">
              <span>Gastos registrados</span>

              <strong>{movements.filter(m=>m.type==="expense").length}</strong>
            </li>

            <li className="flex justify-between">
              <span>Balance actual</span>

              <strong>
                RD${balance.toLocaleString("es-DO")}
              </strong>
            </li>
          </ul>
        </AppCard>
      </section>
    </main>
  );
}

function StatCard({
  title,
  value,
  color,
}:{
  title:string;
  value:number;
  color:string;
}) {
  return (
    <AppCard>
      <p className="text-sm text-slate-400">
        {title}
      </p>

      <h2 className={`mt-3 text-4xl font-black ${color}`}>
        RD${value.toLocaleString("es-DO")}
      </h2>
    </AppCard>
  );
}