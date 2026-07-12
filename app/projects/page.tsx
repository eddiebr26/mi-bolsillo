"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  PauseCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";

import { AppCard } from "@/components/ui/AppCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import {
  createProject,
  deleteProject,
  subscribeToProjects,
  updateProject,
} from "@/services/projects";

import type {
  Project,
  ProjectStatus,
} from "@/types/project";

type ProjectFilter = "all" | ProjectStatus;

type ProjectDraft = {
  name: string;
  description: string;
  budget: number;
  income: number;
  expenses: number;
  status: ProjectStatus;
};

function createEmptyDraft(): ProjectDraft {
  return {
    name: "",
    description: "",
    budget: 0,
    income: 0,
    expenses: 0,
    status: "active",
  };
}

export default function ProjectsPage() {
  const { user } = useAuth();

  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [firebaseError, setFirebaseError] = useState<string | null>(
    null
  );

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<ProjectFilter>("all");

  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState<Project | null>(null);

  const [draft, setDraft] =
    useState<ProjectDraft>(createEmptyDraft);

  useEffect(() => {
    if (!user) {
      setProjects([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setFirebaseError(null);

    const unsubscribe = subscribeToProjects(
      user.uid,
      (data) => {
        setProjects(data);
        setIsLoading(false);
      },
      (error) => {
        setFirebaseError(
          error.message ||
            "No se pudieron cargar los proyectos."
        );
        setIsLoading(false);
      }
    );

    return unsubscribe;
  }, [user]);

  const totals = useMemo(() => {
    const totalBudget = projects.reduce(
      (total, project) => total + project.budget,
      0
    );

    const totalIncome = projects.reduce(
      (total, project) => total + project.income,
      0
    );

    const totalExpenses = projects.reduce(
      (total, project) => total + project.expenses,
      0
    );

    const active = projects.filter(
      (project) => project.status === "active"
    ).length;

    return {
      totalBudget,
      totalIncome,
      totalExpenses,
      profit: totalIncome - totalExpenses,
      active,
      count: projects.length,
    };
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return projects.filter((project) => {
      const matchesSearch =
        project.name
          .toLowerCase()
          .includes(normalizedSearch) ||
        project.description
          .toLowerCase()
          .includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "all" ||
        project.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [projects, search, statusFilter]);

  async function handleCreateProject() {
    if (!user || isSaving) return;

    if (!draft.name.trim()) {
      alert("Escribe el nombre del proyecto.");
      return;
    }

    if (
      draft.budget < 0 ||
      draft.income < 0 ||
      draft.expenses < 0
    ) {
      alert("Los montos no pueden ser negativos.");
      return;
    }

    setIsSaving(true);
    setFirebaseError(null);

    try {
      const now = new Date().toISOString();

      const project: Project = {
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
        ownerId: user.uid,
        spaceId: "space-personal",
        name: draft.name.trim(),
        description: draft.description.trim(),
        budget: draft.budget,
        income: draft.income,
        expenses: draft.expenses,
        status: draft.status,
      };

      await createProject(user.uid, project);

      setDraft(createEmptyDraft());
      setCreating(false);
    } catch (error) {
      setFirebaseError(
        error instanceof Error
          ? error.message
          : "No se pudo crear el proyecto."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleUpdateProject() {
    if (!editing || isSaving) return;

    if (!editing.name.trim()) {
      alert("Escribe el nombre del proyecto.");
      return;
    }

    if (
      editing.budget < 0 ||
      editing.income < 0 ||
      editing.expenses < 0
    ) {
      alert("Los montos no pueden ser negativos.");
      return;
    }

    setIsSaving(true);
    setFirebaseError(null);

    try {
      const updatedProject: Project = {
        ...editing,
        name: editing.name.trim(),
        description: editing.description.trim(),
        updatedAt: new Date().toISOString(),
      };

      await updateProject(
        updatedProject.id,
        updatedProject
      );

      setEditing(null);
    } catch (error) {
      setFirebaseError(
        error instanceof Error
          ? error.message
          : "No se pudo actualizar el proyecto."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteProject() {
    if (!deleting || isSaving) return;

    setIsSaving(true);
    setFirebaseError(null);

    try {
      await deleteProject(deleting.id);
      setDeleting(null);
    } catch (error) {
      setFirebaseError(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar el proyecto."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function changeProjectStatus(
    project: Project,
    status: ProjectStatus
  ) {
    if (isSaving) return;

    setIsSaving(true);
    setFirebaseError(null);

    try {
      await updateProject(project.id, {
        ...project,
        status,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      setFirebaseError(
        error instanceof Error
          ? error.message
          : "No se pudo cambiar el estado."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-8 text-white">
      <section className="mx-auto max-w-6xl">
        <Badge>Proyectos en tiempo real</Badge>

        <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="text-4xl font-black">
              Mis proyectos
            </h1>

            <p className="mt-2 text-slate-400">
              Administra presupuestos, ingresos, gastos y
              rentabilidad.
            </p>
          </div>

          <Button
            type="button"
            onClick={() => setCreating(true)}
          >
            <Plus size={17} />
            Nuevo proyecto
          </Button>
        </div>

        {firebaseError ? (
          <AppCard className="mt-6 border border-red-400/20 bg-red-500/10">
            <p className="text-sm text-red-200">
              {firebaseError}
            </p>
          </AppCard>
        ) : null}

        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Presupuesto total"
            value={totals.totalBudget}
            color="text-sky-300"
          />

          <SummaryCard
            title="Ingresos"
            value={totals.totalIncome}
            color="text-emerald-300"
          />

          <SummaryCard
            title="Gastos"
            value={totals.totalExpenses}
            color="text-red-300"
          />

          <SummaryCard
            title="Ganancia"
            value={totals.profit}
            color={
              totals.profit >= 0
                ? "text-emerald-300"
                : "text-red-300"
            }
          />
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_auto]">
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3">
            <Search
              size={18}
              className="text-slate-500"
            />

            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Buscar proyecto..."
              className="w-full bg-transparent text-sm text-white outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value as ProjectFilter
              )
            }
            className="input"
          >
            <option value="all">Todos</option>
            <option value="active">Activos</option>
            <option value="paused">Pausados</option>
            <option value="completed">Completados</option>
          </select>
        </div>

        {isLoading ? (
          <AppCard className="mt-6">
            <p className="text-slate-300">
              Sincronizando proyectos...
            </p>
          </AppCard>
        ) : (
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            {filteredProjects.length === 0 ? (
              <AppCard className="lg:col-span-2">
                <p className="text-slate-300">
                  No hay proyectos para mostrar.
                </p>
              </AppCard>
            ) : (
              filteredProjects.map((project) => {
                const profit =
                  project.income - project.expenses;

                const budgetUsage =
                  project.budget > 0
                    ? Math.min(
                        100,
                        Math.round(
                          (project.expenses /
                            project.budget) *
                            100
                        )
                      )
                    : 0;

                return (
                  <AppCard key={project.id}>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-xl font-black text-white">
                            {project.name}
                          </h2>

                          <StatusBadge
                            status={project.status}
                          />
                        </div>

                        <p className="mt-2 text-sm leading-6 text-slate-400">
                          {project.description ||
                            "Sin descripción."}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {project.status === "active" ? (
                          <button
                            type="button"
                            onClick={() =>
                              changeProjectStatus(
                                project,
                                "paused"
                              )
                            }
                            className="rounded-xl bg-amber-500/10 p-2 text-amber-300"
                            title="Pausar"
                          >
                            <PauseCircle size={17} />
                          </button>
                        ) : null}

                        {project.status !==
                        "completed" ? (
                          <button
                            type="button"
                            onClick={() =>
                              changeProjectStatus(
                                project,
                                "completed"
                              )
                            }
                            className="rounded-xl bg-emerald-500/10 p-2 text-emerald-300"
                            title="Completar"
                          >
                            <CheckCircle2 size={17} />
                          </button>
                        ) : null}

                        <button
                          type="button"
                          onClick={() =>
                            setEditing(project)
                          }
                          className="rounded-xl bg-white/10 p-2 text-slate-300"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setDeleting(project)
                          }
                          className="rounded-xl bg-red-500/10 p-2 text-red-300"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      <MiniStat
                        label="Presupuesto"
                        value={project.budget}
                      />

                      <MiniStat
                        label="Ingresos"
                        value={project.income}
                      />

                      <MiniStat
                        label="Gastos"
                        value={project.expenses}
                      />

                      <MiniStat
                        label="Ganancia"
                        value={profit}
                        valueClassName={
                          profit >= 0
                            ? "text-emerald-300"
                            : "text-red-300"
                        }
                      />
                    </div>

                    <div className="mt-5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-400">
                          Uso del presupuesto
                        </span>

                        <span className="font-bold text-emerald-300">
                          {budgetUsage}%
                        </span>
                      </div>

                      <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/10">
                        <div
                          className={`h-full rounded-full transition-all ${
                            budgetUsage >= 100
                              ? "bg-red-500"
                              : budgetUsage >= 80
                                ? "bg-amber-500"
                                : "bg-emerald-500"
                          }`}
                          style={{
                            width: `${budgetUsage}%`,
                          }}
                        />
                      </div>
                    </div>
                  </AppCard>
                );
              })
            )}
          </div>
        )}
      </section>

      {creating ? (
        <Modal
          title="Nuevo proyecto"
          onClose={() => setCreating(false)}
        >
          <ProjectDraftFields
            value={draft}
            onChange={setDraft}
          />

          <Button
            className="mt-5 w-full"
            onClick={handleCreateProject}
            disabled={isSaving}
          >
            {isSaving
              ? "Guardando..."
              : "Guardar proyecto"}
          </Button>
        </Modal>
      ) : null}

      {editing ? (
        <Modal
          title="Editar proyecto"
          onClose={() => setEditing(null)}
        >
          <ProjectFields
            value={editing}
            onChange={setEditing}
          />

          <Button
            className="mt-5 w-full"
            onClick={handleUpdateProject}
            disabled={isSaving}
          >
            {isSaving
              ? "Guardando..."
              : "Guardar cambios"}
          </Button>
        </Modal>
      ) : null}

      {deleting ? (
        <Modal
          title="Eliminar proyecto"
          onClose={() => setDeleting(null)}
        >
          <p className="text-slate-300">
            ¿Seguro que quieres eliminar{" "}
            <strong>{deleting.name}</strong>? Esta acción no
            se puede deshacer.
          </p>

          <div className="mt-5 flex gap-3">
            <Button
              type="button"
              variant="ghost"
              className="w-full"
              onClick={() => setDeleting(null)}
              disabled={isSaving}
            >
              Cancelar
            </Button>

            <Button
              type="button"
              variant="danger"
              className="w-full"
              onClick={handleDeleteProject}
              disabled={isSaving}
            >
              {isSaving ? "Eliminando..." : "Eliminar"}
            </Button>
          </div>
        </Modal>
      ) : null}
    </main>
  );
}

function SummaryCard({
  title,
  value,
  color,
}: {
  title: string;
  value: number;
  color: string;
}) {
  return (
    <AppCard>
      <p className="text-sm text-slate-400">
        {title}
      </p>

      <h2
        className={`mt-2 text-3xl font-black ${color}`}
      >
        RD${value.toLocaleString("es-DO")}
      </h2>
    </AppCard>
  );
}

function MiniStat({
  label,
  value,
  valueClassName = "text-white",
}: {
  label: string;
  value: number;
  valueClassName?: string;
}) {
  return (
    <div className="rounded-2xl bg-white/5 p-3">
      <p className="text-xs text-slate-400">
        {label}
      </p>

      <p
        className={`mt-1 font-black ${valueClassName}`}
      >
        RD${value.toLocaleString("es-DO")}
      </p>
    </div>
  );
}

function StatusBadge({
  status,
}: {
  status: ProjectStatus;
}) {
  const styles = {
    active: "bg-emerald-500/10 text-emerald-300",
    paused: "bg-amber-500/10 text-amber-300",
    completed: "bg-sky-500/10 text-sky-300",
  };

  const labels = {
    active: "Activo",
    paused: "Pausado",
    completed: "Completado",
  };

  return (
    <span
      className={`rounded-full px-2 py-1 text-xs font-bold ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

function ProjectDraftFields({
  value,
  onChange,
}: {
  value: ProjectDraft;
  onChange: (value: ProjectDraft) => void;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <input
        className="input md:col-span-2"
        placeholder="Nombre del proyecto"
        value={value.name}
        onChange={(event) =>
          onChange({
            ...value,
            name: event.target.value,
          })
        }
      />

      <textarea
        className="input min-h-24 md:col-span-2"
        placeholder="Descripción"
        value={value.description}
        onChange={(event) =>
          onChange({
            ...value,
            description: event.target.value,
          })
        }
      />

      <MoneyInput
        placeholder="Presupuesto"
        value={value.budget}
        onChange={(budget) =>
          onChange({ ...value, budget })
        }
      />

      <MoneyInput
        placeholder="Ingresos"
        value={value.income}
        onChange={(income) =>
          onChange({ ...value, income })
        }
      />

      <MoneyInput
        placeholder="Gastos"
        value={value.expenses}
        onChange={(expenses) =>
          onChange({ ...value, expenses })
        }
      />

      <select
        className="input"
        value={value.status}
        onChange={(event) =>
          onChange({
            ...value,
            status: event.target
              .value as ProjectStatus,
          })
        }
      >
        <option value="active">Activo</option>
        <option value="paused">Pausado</option>
        <option value="completed">
          Completado
        </option>
      </select>
    </div>
  );
}

function ProjectFields({
  value,
  onChange,
}: {
  value: Project;
  onChange: (value: Project) => void;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <input
        className="input md:col-span-2"
        value={value.name}
        onChange={(event) =>
          onChange({
            ...value,
            name: event.target.value,
          })
        }
      />

      <textarea
        className="input min-h-24 md:col-span-2"
        value={value.description}
        onChange={(event) =>
          onChange({
            ...value,
            description: event.target.value,
          })
        }
      />

      <MoneyInput
        placeholder="Presupuesto"
        value={value.budget}
        onChange={(budget) =>
          onChange({ ...value, budget })
        }
      />

      <MoneyInput
        placeholder="Ingresos"
        value={value.income}
        onChange={(income) =>
          onChange({ ...value, income })
        }
      />

      <MoneyInput
        placeholder="Gastos"
        value={value.expenses}
        onChange={(expenses) =>
          onChange({ ...value, expenses })
        }
      />

      <select
        className="input"
        value={value.status}
        onChange={(event) =>
          onChange({
            ...value,
            status: event.target
              .value as ProjectStatus,
          })
        }
      >
        <option value="active">Activo</option>
        <option value="paused">Pausado</option>
        <option value="completed">
          Completado
        </option>
      </select>
    </div>
  );
}

function MoneyInput({
  placeholder,
  value,
  onChange,
}: {
  placeholder: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <input
      className="input"
      type="number"
      min="0"
      placeholder={placeholder}
      value={value}
      onChange={(event) =>
        onChange(Number(event.target.value))
      }
    />
  );
}

function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[32px] border border-white/10 bg-slate-950 p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-black">
            {title}
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-white/10 p-2 text-slate-300 transition hover:bg-white/15"
          >
            <X size={18} />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}