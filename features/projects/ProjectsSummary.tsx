"use client";

import { Briefcase, TrendingUp } from "lucide-react";
import type { Project } from "@/types/project";

const statusLabels = {
  active: "Activo",
  paused: "Pausado",
  completed: "Completado",
};

interface ProjectsSummaryProps {
  projects: Project[];
  onCreateProject: () => void;
}

export function ProjectsSummary({ projects, onCreateProject }: ProjectsSummaryProps) {
  const activeProjects = projects.filter((project) => project.status === "active");
  const totalBudget = projects.reduce((sum, project) => sum + project.budget, 0);
  const totalGain = projects.reduce((sum, project) => sum + (project.income - project.expenses), 0);
  const mostProfitable = [...projects].sort((a, b) => (b.income - b.expenses) - (a.income - a.expenses))[0];

  return (
    <section className="rounded-[28px] border border-white/10 bg-slate-900/70 p-5 shadow-[0_18px_45px_rgba(0,0,0,0.25)]">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-400">Proyectos</p>
          <h3 className="text-lg font-semibold text-white">Tu visión en marcha</h3>
        </div>
        <button
          type="button"
          onClick={onCreateProject}
          className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-300"
        >
          + Crear proyecto
        </button>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <div className="rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4">
          <div className="flex items-center gap-2 text-sm text-emerald-300">
            <Briefcase size={16} />
            <span>Proyectos activos</span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-white">{activeProjects.length}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <TrendingUp size={16} />
            <span>Presupuesto total</span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-white">RD${totalBudget.toLocaleString("es-DO")}</p>
        </div>
        <div className="rounded-2xl border border-sky-400/20 bg-sky-500/10 p-4">
          <div className="flex items-center gap-2 text-sm text-sky-300">
            <TrendingUp size={16} />
            <span>Ganancia total</span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-white">RD${totalGain.toLocaleString("es-DO")}</p>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-white/10 bg-slate-950/70 p-4">
        <p className="text-sm text-slate-400">Proyecto más rentable</p>
        <p className="mt-1 font-semibold text-white">{mostProfitable?.name ?? "Sin proyectos"}</p>
        <p className="text-sm text-slate-400">{mostProfitable ? `Ganancia estimada: RD$${(mostProfitable.income - mostProfitable.expenses).toLocaleString("es-DO")}` : "—"}</p>
      </div>

      <div className="mt-4 space-y-3">
        {projects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 p-4 text-sm text-slate-400">
            Aún no hay proyectos en este espacio.
          </div>
        ) : (
          projects.map((project) => {
            const gain = project.income - project.expenses;
            const progress = Math.min(100, Math.round((gain / project.budget) * 100));

            return (
              <div key={project.id} className="rounded-2xl border border-white/10 bg-slate-950/70 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-white">{project.name}</p>
                    <p className="mt-1 text-sm text-slate-400">{project.description}</p>
                  </div>
                  <span className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300">
                    {statusLabels[project.status]}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between text-sm text-slate-400">
                  <span>Presupuesto: RD${project.budget.toLocaleString("es-DO")}</span>
                  <span>Ganancia: RD${gain.toLocaleString("es-DO")}</span>
                </div>

                <div className="mt-3 h-2 rounded-full bg-slate-800">
                  <div className="h-2 rounded-full bg-emerald-500" style={{ width: `${Math.max(progress, 8)}%` }} />
                </div>
                <p className="mt-2 text-xs text-slate-500">Avance estimado: {progress}%</p>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
