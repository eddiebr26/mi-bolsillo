"use client";

import { AppCard } from "@/components/ui/AppCard";
import { Badge } from "@/components/ui/Badge";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { Movement } from "@/types/movement";

const monthlyBudget = 60000;

export default function BudgetsPage() {
  const [movements] = useLocalStorage<Movement[]>("mi-bolsillo-movements", []);

  const expenses = movements
    .filter((movement) => movement.type === "expense")
    .reduce((total, movement) => total + movement.amount, 0);

  const remaining = monthlyBudget - expenses;
  const usedPercent = Math.min(100, Math.round((expenses / monthlyBudget) * 100));

  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-8 text-white">
      <section className="mx-auto max-w-5xl">
        <Badge>Presupuestos</Badge>

        <h1 className="mt-4 text-3xl font-black">Presupuesto mensual</h1>

        <AppCard className="mt-6">
          <p className="text-sm text-slate-400">Presupuesto total</p>
          <h2 className="mt-2 text-4xl font-black">
            RD${monthlyBudget.toLocaleString("es-DO")}
          </h2>

          <div className="mt-6">
            <div className="flex justify-between text-sm">
              <span>Usado: RD${expenses.toLocaleString("es-DO")}</span>
              <span>{usedPercent}%</span>
            </div>

            <div className="mt-2 h-3 rounded-full bg-white/10">
              <div
                className="h-3 rounded-full bg-emerald-500"
                style={{ width: `${usedPercent}%` }}
              />
            </div>
          </div>

          <p className="mt-4 text-sm text-slate-300">
            Disponible:{" "}
            <span className={remaining >= 0 ? "text-emerald-300" : "text-red-300"}>
              RD${remaining.toLocaleString("es-DO")}
            </span>
          </p>
        </AppCard>
      </section>
    </main>
  );
}