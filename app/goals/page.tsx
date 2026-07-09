"use client";

import { Trash2 } from "lucide-react";
import { AppCard } from "@/components/ui/AppCard";
import { Badge } from "@/components/ui/Badge";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { Goal } from "@/types/goal";

export default function GoalsPage() {
  const [goals, setGoals] = useLocalStorage<Goal[]>("mi-bolsillo-goals", []);

  function deleteGoal(id: string) {
    setGoals((current) => current.filter((goal) => goal.id !== id));
  }

  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-8 text-white">
      <section className="mx-auto max-w-5xl">
        <Badge>Metas</Badge>

        <h1 className="mt-4 text-3xl font-black">Metas de ahorro</h1>

        <div className="mt-6 space-y-3">
          {goals.length === 0 ? (
            <AppCard>
              <p className="text-slate-300">No hay metas registradas.</p>
            </AppCard>
          ) : (
            goals.map((goal) => {
              const progress = Math.min(
                100,
                Math.round((goal.currentAmount / goal.targetAmount) * 100)
              );

              return (
                <AppCard key={goal.id}>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-bold">{goal.name}</p>
                      <p className="text-sm text-slate-400">
                        {goal.category} · vence {goal.deadline}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteGoal(goal.id)}
                      className="rounded-xl bg-red-500/10 p-2 text-red-300 hover:bg-red-500/20"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <div className="mt-4">
                    <div className="flex justify-between text-sm">
                      <span>
                        RD${goal.currentAmount.toLocaleString("es-DO")}
                      </span>
                      <span>
                        RD${goal.targetAmount.toLocaleString("es-DO")}
                      </span>
                    </div>

                    <div className="mt-2 h-3 rounded-full bg-white/10">
                      <div
                        className="h-3 rounded-full bg-emerald-500"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <p className="mt-2 text-sm text-emerald-300">
                      {progress}% completado
                    </p>
                  </div>
                </AppCard>
              );
            })
          )}
        </div>
      </section>
    </main>
  );
}