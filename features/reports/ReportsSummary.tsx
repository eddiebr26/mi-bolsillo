"use client";

import { BarChart3, CircleDollarSign, Landmark, TrendingUp } from "lucide-react";
import type { Debt } from "@/types/debt";
import type { Goal } from "@/types/goal";
import type { Movement } from "@/types/movement";
import type { Project } from "@/types/project";

interface ReportsSummaryProps {
  movements: Movement[];
  debts: Debt[];
  goals: Goal[];
  projects: Project[];
}

interface MetricCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  accent: string;
}

function MetricCard({ title, value, icon, accent }: MetricCardProps) {
  return (
    <div className={`rounded-2xl border p-4 ${accent}`}>
      <div className="flex items-center gap-2 text-sm">
        {icon}
        <span>{title}</span>
      </div>
      <p className="mt-3 text-xl font-semibold text-white">{value}</p>
    </div>
  );
}

export function ReportsSummary({ movements, debts, goals, projects }: ReportsSummaryProps) {
  const income = movements.filter((movement) => movement.type === "income").reduce((sum, movement) => sum + movement.amount, 0);
  const expense = movements.filter((movement) => movement.type === "expense").reduce((sum, movement) => sum + movement.amount, 0);
  const balance = income - expense;
  const pendingDebts = debts.filter((debt) => debt.status === "pending").reduce((sum, debt) => sum + (debt.amount - debt.paidAmount), 0);
  const savedGoals = goals.reduce((sum, goal) => sum + goal.currentAmount, 0);
  const projectGain = projects.reduce((sum, project) => sum + (project.income - project.expenses), 0);

  const analysisMessages = [
    income > expense ? "Vas positivo 😎 Tu bolsillo está respirando mejor que nunca." : "Alerta suave 😅 Este espacio está gastando más de lo que entra.",
    goals.length > 0 ? "Tienes metas en camino 🎯 No las sueltes." : null,
    debts.some((debt) => debt.status === "pending") ? "Hay deudas pendientes 👀 Mejor tenerlas vigiladas antes de que se pongan intensas." : null,
  ].filter(Boolean) as string[];

  const maxValue = Math.max(income, expense, 1);
  const incomeHeight = Math.round((income / maxValue) * 100);
  const expenseHeight = Math.round((expense / maxValue) * 100);

  return (
    <section className="rounded-[28px] border border-white/10 bg-slate-900/70 p-5 shadow-[0_18px_45px_rgba(0,0,0,0.25)]">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-400">Reportes</p>
          <h3 className="text-lg font-semibold text-white">Análisis del espacio</h3>
        </div>
        <div className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-300">
          En vivo
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <MetricCard title="Ingresos totales" value={`RD$${income.toLocaleString("es-DO")}`} icon={<CircleDollarSign size={16} />} accent="border-emerald-400/20 bg-emerald-500/10" />
        <MetricCard title="Gastos totales" value={`RD$${expense.toLocaleString("es-DO")}`} icon={<BarChart3 size={16} />} accent="border-rose-400/20 bg-rose-500/10" />
        <MetricCard title="Balance" value={`RD$${balance.toLocaleString("es-DO")}`} icon={<TrendingUp size={16} />} accent="border-sky-400/20 bg-sky-500/10" />
        <MetricCard title="Deudas pendientes" value={`RD$${pendingDebts.toLocaleString("es-DO")}`} icon={<Landmark size={16} />} accent="border-amber-400/20 bg-amber-500/10" />
        <MetricCard title="Ahorrado en metas" value={`RD$${savedGoals.toLocaleString("es-DO")}`} icon={<TrendingUp size={16} />} accent="border-violet-400/20 bg-violet-500/10" />
        <MetricCard title="Ganancia de proyectos" value={`RD$${projectGain.toLocaleString("es-DO")}`} icon={<BarChart3 size={16} />} accent="border-cyan-400/20 bg-cyan-500/10" />
      </div>

      <div className="mt-5 rounded-2xl border border-white/10 bg-slate-950/70 p-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-400">Mini gráfica</p>
          <p className="text-sm text-slate-500">Ingresos vs gastos</p>
        </div>
        <div className="mt-4 flex h-36 items-end justify-center gap-6">
          <div className="flex flex-col items-center gap-2">
            <div className="flex h-28 w-12 items-end rounded-t-2xl bg-emerald-500/80" style={{ height: `${incomeHeight}%` }} />
            <span className="text-xs text-slate-400">Ingresos</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="flex h-28 w-12 items-end rounded-t-2xl bg-rose-500/80" style={{ height: `${expenseHeight}%` }} />
            <span className="text-xs text-slate-400">Gastos</span>
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4">
        <p className="text-sm font-semibold text-emerald-300">Análisis de Bolsi</p>
        <div className="mt-2 space-y-2">
          {analysisMessages.map((message) => (
            <p key={message} className="text-sm text-slate-200">
              • {message}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
