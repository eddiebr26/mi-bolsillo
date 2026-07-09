"use client";

import { Trash2 } from "lucide-react";
import { AppCard } from "@/components/ui/AppCard";
import { Badge } from "@/components/ui/Badge";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import type { Project } from "@/types/project";

export default function ProjectsPage() {
  const [projects, setProjects] = useLocalStorage<Project[]>(
    "mi-bolsillo-projects",
    []
  );

  function deleteProject(id: string) {
    setProjects((current) => current.filter((project) => project.id !== id));
  }

  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-8 text-white">
      <section className="mx-auto max-w-5xl">
        <Badge>Proyectos</Badge>

        <h1 className="mt-4 text-3xl font-black">Proyectos</h1>

        <div className="mt-6 space-y-3">
          {projects.length === 0 ? (
            <AppCard>
              <p className="text-slate-300">No hay proyectos registrados.</p>
            </AppCard>
          ) : (
            projects.map((project) => {
              const profit = project.income - project.expenses;

              return (
                <AppCard key={project.id}>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-bold">{project.name}</p>
                      <p className="text-sm text-slate-400">
                        {project.description}
                      </p>
                      <p className="mt-1 text-sm text-emerald-300">
                        Estado: {project.status}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteProject(project.id)}
                      className="rounded-xl bg-red-500/10 p-2 text-red-300 hover:bg-red-500/20"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    <MiniStat label="Presupuesto" value={project.budget} />
                    <MiniStat label="Ingresos" value={project.income} />
                    <MiniStat label="Ganancia" value={profit} />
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

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-white/5 p-3">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-1 font-black">RD${value.toLocaleString("es-DO")}</p>
    </div>
  );
}