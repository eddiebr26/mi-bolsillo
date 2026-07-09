"use client";

import { Target, TrendingUp } from "lucide-react";
import type { Goal } from "@/types/goal";

interface GoalsSummaryProps {
  goals: Goal[];
  onCreateGoal: () => void;
}

export function GoalsSummary({ goals, onCreateGoal }: GoalsSummaryProps) {
  const totalTarget = goals.reduce((sum, goal) => sum + goal.targetAmount, 0);
  const totalSaved = goals.reduce((sum, goal) => sum + goal.currentAmount, 0);
  const mostAdvanced = [...goals].sort((a, b) => (b.currentAmount / b.targetAmount) - (a.currentAmount / a.targetAmount))[0];

  return (
    <section className="rounded-[28px] border border-white/10 bg-slate-900/70 p-5 shadow-[0_18px_45px_rgba(0,0,0,0.25)]">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-400">Metas de ahorro</p>
          <h3 className="text-lg font-semibold text-white">Tu progreso en cifras</h3>
        </div>
        <button
          type="button"
          onClick={onCreateGoal}
          className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-300"
        >
          + Crear meta
        </button>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <div className="rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4">
          <div className="flex items-center gap-2 text-sm text-emerald-300">
            <Target size={16} />
            <span>Metas activas</span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-white">{goals.length}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <TrendingUp size={16} />
            <span>Total objetivo</span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-white">RD${totalTarget.toLocaleString("es-DO")}</p>
        </div>
        <div className="rounded-2xl border border-sky-400/20 bg-sky-500/10 p-4">
          <div className="flex items-center gap-2 text-sm text-sky-300">
            <TrendingUp size={16} />
            <span>Total ahorrado</span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-white">RD${totalSaved.toLocaleString("es-DO")}</p>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-white/10 bg-slate-950/70 p-4">
        <p className="text-sm text-slate-400">Meta más avanzada</p>
        <p className="mt-1 font-semibold text-white">{mostAdvanced?.name ?? "Sin metas"}</p>
        <p className="text-sm text-slate-400">{mostAdvanced ? `${Math.round((mostAdvanced.currentAmount / mostAdvanced.targetAmount) * 100)}% completada` : "—"}</p>
      </div>

      <div className="mt-4 space-y-3">
        {goals.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 p-4 text-sm text-slate-400">
            Aún no hay metas en este espacio.
          </div>
        ) : (
          goals.map((goal) => {
            const progress = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));

            return (
              <div key={goal.id} className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-white">{goal.name}</p>
                    <p className="mt-1 text-sm text-slate-400">{goal.category}</p>
                  </div>
                  <span className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300">
                    {progress}%
                  </span>
                </div>

                <div className="mt-3 h-2 rounded-full bg-slate-800">
                  <div className="h-2 rounded-full bg-emerald-500" style={{ width: `${Math.max(progress, 8)}%` }} />
                </div>

                <div className="mt-3 flex items-center justify-between text-sm text-slate-400">
                  <span>RD${goal.currentAmount.toLocaleString("es-DO")} / RD${goal.targetAmount.toLocaleString("es-DO")}</span>
                  <span>{goal.deadline}</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
