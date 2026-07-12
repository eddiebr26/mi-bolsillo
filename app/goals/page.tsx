"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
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
  createGoal,
  deleteGoal,
  subscribeToGoals,
  updateGoal,
} from "@/services/goals";
import type { Goal } from "@/types/goal";

type GoalDraft = {
  name: string;
  category: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
};

function getToday() {
  return new Date().toISOString().slice(0, 10);
}

function createEmptyDraft(): GoalDraft {
  return {
    name: "",
    category: "",
    targetAmount: 0,
    currentAmount: 0,
    deadline: getToday(),
  };
}

export default function GoalsPage() {
  const { user } = useAuth();

  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [firebaseError, setFirebaseError] = useState<string | null>(
    null
  );

  const [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Goal | null>(null);
  const [deleting, setDeleting] = useState<Goal | null>(null);
  const [draft, setDraft] = useState<GoalDraft>(createEmptyDraft);

  useEffect(() => {
    if (!user) {
      setGoals([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setFirebaseError(null);

    const unsubscribe = subscribeToGoals(
      user.uid,
      (data) => {
        setGoals(data);
        setIsLoading(false);
      },
      (error) => {
        setFirebaseError(
          error.message || "No se pudieron cargar las metas."
        );
        setIsLoading(false);
      }
    );

    return unsubscribe;
  }, [user]);

  const totals = useMemo(() => {
    const target = goals.reduce(
      (total, goal) => total + goal.targetAmount,
      0
    );

    const saved = goals.reduce(
      (total, goal) => total + goal.currentAmount,
      0
    );

    const completed = goals.filter(
      (goal) => goal.currentAmount >= goal.targetAmount
    ).length;

    const progress =
      target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;

    return {
      target,
      saved,
      completed,
      count: goals.length,
      progress,
    };
  }, [goals]);

  const filteredGoals = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return goals.filter((goal) => {
      return (
        goal.name.toLowerCase().includes(normalizedSearch) ||
        goal.category.toLowerCase().includes(normalizedSearch)
      );
    });
  }, [goals, search]);

  async function handleCreateGoal() {
    if (!user || isSaving) return;

    if (
      !draft.name.trim() ||
      !draft.category.trim() ||
      draft.targetAmount <= 0
    ) {
      alert("Completa el nombre, la categoría y el monto objetivo.");
      return;
    }

    if (
      draft.currentAmount < 0 ||
      draft.currentAmount > draft.targetAmount
    ) {
      alert("Revisa el monto ahorrado.");
      return;
    }

    setIsSaving(true);
    setFirebaseError(null);

    try {
      const now = new Date().toISOString();

      const goal: Goal = {
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
        ownerId: user.uid,
        spaceId: "space-personal",
        name: draft.name.trim(),
        category: draft.category.trim(),
        targetAmount: draft.targetAmount,
        currentAmount: draft.currentAmount,
        deadline: draft.deadline,
      };

      await createGoal(user.uid, goal);

      setDraft(createEmptyDraft());
      setCreating(false);
    } catch (error) {
      setFirebaseError(
        error instanceof Error
          ? error.message
          : "No se pudo crear la meta."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleUpdateGoal() {
    if (!editing || isSaving) return;

    if (
      !editing.name.trim() ||
      !editing.category.trim() ||
      editing.targetAmount <= 0
    ) {
      alert("Completa el nombre, la categoría y el monto objetivo.");
      return;
    }

    if (
      editing.currentAmount < 0 ||
      editing.currentAmount > editing.targetAmount
    ) {
      alert("Revisa el monto ahorrado.");
      return;
    }

    setIsSaving(true);
    setFirebaseError(null);

    try {
      const updatedGoal: Goal = {
        ...editing,
        name: editing.name.trim(),
        category: editing.category.trim(),
        updatedAt: new Date().toISOString(),
      };

      await updateGoal(updatedGoal.id, updatedGoal);
      setEditing(null);
    } catch (error) {
      setFirebaseError(
        error instanceof Error
          ? error.message
          : "No se pudo actualizar la meta."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteGoal() {
    if (!deleting || isSaving) return;

    setIsSaving(true);
    setFirebaseError(null);

    try {
      await deleteGoal(deleting.id);
      setDeleting(null);
    } catch (error) {
      setFirebaseError(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar la meta."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function completeGoal(goal: Goal) {
    if (isSaving) return;

    setIsSaving(true);
    setFirebaseError(null);

    try {
      await updateGoal(goal.id, {
        ...goal,
        currentAmount: goal.targetAmount,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      setFirebaseError(
        error instanceof Error
          ? error.message
          : "No se pudo completar la meta."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-8 text-white">
      <section className="mx-auto max-w-6xl">
        <Badge>Metas en tiempo real</Badge>

        <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="text-4xl font-black">Metas de ahorro</h1>

            <p className="mt-2 text-slate-400">
              Crea, actualiza y sigue el progreso de tus metas.
            </p>
          </div>

          <Button
            type="button"
            onClick={() => setCreating(true)}
          >
            <Plus size={17} />
            Nueva meta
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
            title="Objetivo total"
            value={totals.target}
            color="text-sky-300"
          />

          <SummaryCard
            title="Ahorrado"
            value={totals.saved}
            color="text-emerald-300"
          />

          <SummaryCard
            title="Metas completadas"
            value={totals.completed}
            color="text-violet-300"
            isMoney={false}
          />

          <SummaryCard
            title="Progreso general"
            value={totals.progress}
            color="text-amber-300"
            isMoney={false}
            suffix="%"
          />
        </div>

        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3">
          <Search size={18} className="text-slate-500" />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por nombre o categoría..."
            className="w-full bg-transparent text-sm text-white outline-none"
          />
        </div>

        {isLoading ? (
          <AppCard className="mt-6">
            <p className="text-slate-300">
              Sincronizando metas...
            </p>
          </AppCard>
        ) : (
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            {filteredGoals.length === 0 ? (
              <AppCard className="lg:col-span-2">
                <p className="text-slate-300">
                  No hay metas para mostrar.
                </p>
              </AppCard>
            ) : (
              filteredGoals.map((goal) => {
                const progress = Math.min(
                  100,
                  Math.round(
                    (goal.currentAmount / goal.targetAmount) * 100
                  )
                );

                const remaining = Math.max(
                  goal.targetAmount - goal.currentAmount,
                  0
                );

                const completed =
                  goal.currentAmount >= goal.targetAmount;

                return (
                  <AppCard key={goal.id}>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-lg font-bold text-white">
                            {goal.name}
                          </p>

                          {completed ? (
                            <span className="rounded-full bg-emerald-500/10 px-2 py-1 text-xs font-bold text-emerald-300">
                              Completada
                            </span>
                          ) : null}
                        </div>

                        <p className="mt-1 text-sm text-slate-400">
                          {goal.category} · vence {goal.deadline}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {!completed ? (
                          <button
                            type="button"
                            onClick={() => completeGoal(goal)}
                            className="rounded-xl bg-emerald-500/10 p-2 text-emerald-300 transition hover:bg-emerald-500/20"
                            title="Completar meta"
                          >
                            <CheckCircle2 size={17} />
                          </button>
                        ) : null}

                        <button
                          type="button"
                          onClick={() => setEditing(goal)}
                          className="rounded-xl bg-white/10 p-2 text-slate-300 transition hover:bg-white/15"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleting(goal)}
                          className="rounded-xl bg-red-500/10 p-2 text-red-300 transition hover:bg-red-500/20"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-5 grid gap-3 sm:grid-cols-3">
                      <MiniStat
                        label="Objetivo"
                        value={goal.targetAmount}
                      />

                      <MiniStat
                        label="Ahorrado"
                        value={goal.currentAmount}
                      />

                      <MiniStat
                        label="Falta"
                        value={remaining}
                      />
                    </div>

                    <div className="mt-5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-400">
                          Progreso
                        </span>

                        <span className="font-bold text-emerald-300">
                          {progress}%
                        </span>
                      </div>

                      <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-emerald-500 transition-all"
                          style={{ width: `${progress}%` }}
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
          title="Nueva meta"
          onClose={() => setCreating(false)}
        >
          <GoalDraftFields
            value={draft}
            onChange={setDraft}
          />

          <Button
            className="mt-5 w-full"
            onClick={handleCreateGoal}
            disabled={isSaving}
          >
            {isSaving ? "Guardando..." : "Guardar meta"}
          </Button>
        </Modal>
      ) : null}

      {editing ? (
        <Modal
          title="Editar meta"
          onClose={() => setEditing(null)}
        >
          <GoalFields
            value={editing}
            onChange={setEditing}
          />

          <Button
            className="mt-5 w-full"
            onClick={handleUpdateGoal}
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
          title="Eliminar meta"
          onClose={() => setDeleting(null)}
        >
          <p className="text-slate-300">
            ¿Seguro que quieres eliminar{" "}
            <strong>{deleting.name}</strong>? Esta acción no se
            puede deshacer.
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
              onClick={handleDeleteGoal}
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
  isMoney = true,
  suffix = "",
}: {
  title: string;
  value: number;
  color: string;
  isMoney?: boolean;
  suffix?: string;
}) {
  return (
    <AppCard>
      <p className="text-sm text-slate-400">{title}</p>

      <h2 className={`mt-2 text-3xl font-black ${color}`}>
        {isMoney
          ? `RD$${value.toLocaleString("es-DO")}`
          : `${value}${suffix}`}
      </h2>
    </AppCard>
  );
}

function MiniStat({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl bg-white/5 p-3">
      <p className="text-xs text-slate-400">{label}</p>

      <p className="mt-1 font-black text-white">
        RD${value.toLocaleString("es-DO")}
      </p>
    </div>
  );
}

function GoalDraftFields({
  value,
  onChange,
}: {
  value: GoalDraft;
  onChange: (value: GoalDraft) => void;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <input
        className="input"
        placeholder="Nombre de la meta"
        value={value.name}
        onChange={(event) =>
          onChange({
            ...value,
            name: event.target.value,
          })
        }
      />

      <input
        className="input"
        placeholder="Categoría"
        value={value.category}
        onChange={(event) =>
          onChange({
            ...value,
            category: event.target.value,
          })
        }
      />

      <input
        className="input"
        type="number"
        min="0"
        placeholder="Monto objetivo"
        value={value.targetAmount}
        onChange={(event) =>
          onChange({
            ...value,
            targetAmount: Number(event.target.value),
          })
        }
      />

      <input
        className="input"
        type="number"
        min="0"
        placeholder="Monto ahorrado"
        value={value.currentAmount}
        onChange={(event) =>
          onChange({
            ...value,
            currentAmount: Number(event.target.value),
          })
        }
      />

      <input
        className="input md:col-span-2"
        type="date"
        value={value.deadline}
        onChange={(event) =>
          onChange({
            ...value,
            deadline: event.target.value,
          })
        }
      />
    </div>
  );
}

function GoalFields({
  value,
  onChange,
}: {
  value: Goal;
  onChange: (value: Goal) => void;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <input
        className="input"
        value={value.name}
        onChange={(event) =>
          onChange({
            ...value,
            name: event.target.value,
          })
        }
      />

      <input
        className="input"
        value={value.category}
        onChange={(event) =>
          onChange({
            ...value,
            category: event.target.value,
          })
        }
      />

      <input
        className="input"
        type="number"
        min="0"
        value={value.targetAmount}
        onChange={(event) =>
          onChange({
            ...value,
            targetAmount: Number(event.target.value),
          })
        }
      />

      <input
        className="input"
        type="number"
        min="0"
        value={value.currentAmount}
        onChange={(event) =>
          onChange({
            ...value,
            currentAmount: Number(event.target.value),
          })
        }
      />

      <input
        className="input md:col-span-2"
        type="date"
        value={value.deadline}
        onChange={(event) =>
          onChange({
            ...value,
            deadline: event.target.value,
          })
        }
      />
    </div>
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
          <h2 className="text-2xl font-black">{title}</h2>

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