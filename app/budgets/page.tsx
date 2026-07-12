"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Pencil,
  Plus,
  Search,
  Trash2,
  WalletCards,
  X,
} from "lucide-react";

import { AppCard } from "@/components/ui/AppCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import {
  createBudget,
  deleteBudget,
  subscribeToBudgets,
  updateBudget,
} from "@/services/budgets";

import type { Budget } from "@/types/budget";

type BudgetDraft = {
  name: string;
  amount: number;
  spent: number;
  month: string;
  category: string;
};

function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}

function createEmptyDraft(): BudgetDraft {
  return {
    name: "",
    amount: 0,
    spent: 0,
    month: currentMonth(),
    category: "",
  };
}

const currencyFormatter = new Intl.NumberFormat("es-DO", {
  style: "currency",
  currency: "DOP",
  maximumFractionDigits: 0,
});

export default function BudgetsPage() {
  const { user } = useAuth();

  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [monthFilter, setMonthFilter] = useState(currentMonth());

  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Budget | null>(null);
  const [deleting, setDeleting] = useState<Budget | null>(null);

  const [draft, setDraft] = useState<BudgetDraft>(
    createEmptyDraft
  );

  useEffect(() => {
    if (!user) {
      setBudgets([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const unsubscribe = subscribeToBudgets(
      user.uid,
      (data) => {
        setBudgets(data);
        setLoading(false);
      },
      (firebaseError) => {
        setError(firebaseError.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user]);

  const filteredBudgets = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return budgets.filter((budget) => {
      const matchesSearch =
        budget.name.toLowerCase().includes(normalizedSearch) ||
        budget.category
          .toLowerCase()
          .includes(normalizedSearch);

      const matchesMonth =
        !monthFilter || budget.month === monthFilter;

      return matchesSearch && matchesMonth;
    });
  }, [budgets, search, monthFilter]);

  const totals = useMemo(() => {
    const amount = filteredBudgets.reduce(
      (total, budget) => total + budget.amount,
      0
    );

    const spent = filteredBudgets.reduce(
      (total, budget) => total + budget.spent,
      0
    );

    return {
      amount,
      spent,
      remaining: amount - spent,
      usage:
        amount > 0
          ? Math.round((spent / amount) * 100)
          : 0,
    };
  }, [filteredBudgets]);

  async function handleCreateBudget() {
    if (!user || saving) return;

    if (
      !draft.name.trim() ||
      !draft.category.trim() ||
      draft.amount <= 0
    ) {
      alert("Completa el nombre, la categoría y el monto.");
      return;
    }

    if (draft.spent < 0) {
      alert("El monto gastado no puede ser negativo.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const now = new Date().toISOString();

      const budget: Budget = {
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
        ownerId: user.uid,
        spaceId: "space-personal",
        name: draft.name.trim(),
        amount: draft.amount,
        spent: draft.spent,
        month: draft.month,
        category: draft.category.trim(),
      };

      await createBudget(user.uid, budget);

      setDraft(createEmptyDraft());
      setCreating(false);
    } catch (createError) {
      setError(
        createError instanceof Error
          ? createError.message
          : "No se pudo crear el presupuesto."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdateBudget() {
    if (!editing || saving) return;

    if (
      !editing.name.trim() ||
      !editing.category.trim() ||
      editing.amount <= 0
    ) {
      alert("Completa el nombre, la categoría y el monto.");
      return;
    }

    if (editing.spent < 0) {
      alert("El monto gastado no puede ser negativo.");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      await updateBudget(editing.id, {
        ...editing,
        name: editing.name.trim(),
        category: editing.category.trim(),
        updatedAt: new Date().toISOString(),
      });

      setEditing(null);
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "No se pudo actualizar el presupuesto."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteBudget() {
    if (!deleting || saving) return;

    setSaving(true);
    setError(null);

    try {
      await deleteBudget(deleting.id);
      setDeleting(null);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "No se pudo eliminar el presupuesto."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#07111f] text-white">
        Sincronizando presupuestos...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-8 text-white">
      <section className="mx-auto max-w-7xl">
        <Badge>Presupuestos en tiempo real</Badge>

        <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="text-4xl font-black">
              Mis presupuestos
            </h1>

            <p className="mt-2 text-slate-400">
              Controla cuánto planeas gastar y cuánto has usado.
            </p>
          </div>

          <Button
            type="button"
            onClick={() => setCreating(true)}
          >
            <Plus size={17} />
            Nuevo presupuesto
          </Button>
        </div>

        {error ? (
          <AppCard className="mt-6 border border-red-400/20 bg-red-500/10">
            <p className="text-sm text-red-200">{error}</p>
          </AppCard>
        ) : null}

        <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Presupuesto total"
            value={totals.amount}
          />

          <SummaryCard
            title="Gastado"
            value={totals.spent}
          />

          <SummaryCard
            title="Disponible"
            value={totals.remaining}
          />

          <AppCard>
            <p className="text-sm text-slate-400">
              Uso general
            </p>

            <p
              className={`mt-3 text-3xl font-black ${
                totals.usage > 100
                  ? "text-red-300"
                  : totals.usage >= 80
                    ? "text-amber-300"
                    : "text-emerald-300"
              }`}
            >
              {totals.usage}%
            </p>
          </AppCard>
        </section>

        <section className="mt-6 grid gap-4 lg:grid-cols-[1fr_auto]">
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3">
            <Search size={18} className="text-slate-500" />

            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Buscar por nombre o categoría..."
              className="w-full bg-transparent text-sm text-white outline-none"
            />
          </div>

          <input
            type="month"
            value={monthFilter}
            onChange={(event) =>
              setMonthFilter(event.target.value)
            }
            className="rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none"
          />
        </section>

        <section className="mt-6 grid gap-4 lg:grid-cols-2">
          {filteredBudgets.length === 0 ? (
            <AppCard className="lg:col-span-2">
              <p className="text-center text-slate-400">
                No hay presupuestos para este período.
              </p>
            </AppCard>
          ) : (
            filteredBudgets.map((budget) => {
              const usage =
                budget.amount > 0
                  ? Math.round(
                      (budget.spent / budget.amount) * 100
                    )
                  : 0;

              const remaining =
                budget.amount - budget.spent;

              return (
                <AppCard key={budget.id}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="rounded-2xl bg-emerald-500/15 p-3 text-emerald-300">
                        <WalletCards size={20} />
                      </div>

                      <div>
                        <h2 className="text-xl font-black">
                          {budget.name}
                        </h2>

                        <p className="text-sm text-slate-400">
                          {budget.category} · {budget.month}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setEditing(budget)}
                        className="rounded-xl bg-white/10 p-2 text-slate-300"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleting(budget)}
                        className="rounded-xl bg-red-500/10 p-2 text-red-300"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-3">
                    <MiniStat
                      label="Límite"
                      value={budget.amount}
                    />

                    <MiniStat
                      label="Gastado"
                      value={budget.spent}
                    />

                    <MiniStat
                      label="Disponible"
                      value={remaining}
                    />
                  </div>

                  <div className="mt-5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-400">
                        Progreso
                      </span>

                      <span
                        className={
                          usage > 100
                            ? "font-bold text-red-300"
                            : usage >= 80
                              ? "font-bold text-amber-300"
                              : "font-bold text-emerald-300"
                        }
                      >
                        {usage}%
                      </span>
                    </div>

                    <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full ${
                          usage > 100
                            ? "bg-red-500"
                            : usage >= 80
                              ? "bg-amber-500"
                              : "bg-emerald-500"
                        }`}
                        style={{
                          width: `${Math.min(100, usage)}%`,
                        }}
                      />
                    </div>
                  </div>
                </AppCard>
              );
            })
          )}
        </section>
      </section>

      {creating ? (
        <Modal
          title="Nuevo presupuesto"
          onClose={() => setCreating(false)}
        >
          <BudgetDraftFields
            value={draft}
            onChange={setDraft}
          />

          <Button
            className="mt-5 w-full"
            onClick={handleCreateBudget}
            disabled={saving}
          >
            {saving
              ? "Guardando..."
              : "Guardar presupuesto"}
          </Button>
        </Modal>
      ) : null}

      {editing ? (
        <Modal
          title="Editar presupuesto"
          onClose={() => setEditing(null)}
        >
          <BudgetFields
            value={editing}
            onChange={setEditing}
          />

          <Button
            className="mt-5 w-full"
            onClick={handleUpdateBudget}
            disabled={saving}
          >
            {saving
              ? "Guardando..."
              : "Guardar cambios"}
          </Button>
        </Modal>
      ) : null}

      {deleting ? (
        <Modal
          title="Eliminar presupuesto"
          onClose={() => setDeleting(null)}
        >
          <p className="text-slate-300">
            ¿Seguro que quieres eliminar{" "}
            <strong>{deleting.name}</strong>?
          </p>

          <div className="mt-5 flex gap-3">
            <Button
              type="button"
              variant="ghost"
              className="w-full"
              onClick={() => setDeleting(null)}
              disabled={saving}
            >
              Cancelar
            </Button>

            <Button
              type="button"
              variant="danger"
              className="w-full"
              onClick={handleDeleteBudget}
              disabled={saving}
            >
              {saving ? "Eliminando..." : "Eliminar"}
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
}: {
  title: string;
  value: number;
}) {
  return (
    <AppCard>
      <p className="text-sm text-slate-400">{title}</p>

      <p className="mt-3 text-3xl font-black">
        {currencyFormatter.format(value)}
      </p>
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
      <p className="text-xs text-slate-500">{label}</p>

      <p className="mt-1 font-black">
        {currencyFormatter.format(value)}
      </p>
    </div>
  );
}

function BudgetDraftFields({
  value,
  onChange,
}: {
  value: BudgetDraft;
  onChange: (value: BudgetDraft) => void;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <input
        className="input"
        placeholder="Nombre"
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
        placeholder="Monto"
        value={value.amount}
        onChange={(event) =>
          onChange({
            ...value,
            amount: Number(event.target.value),
          })
        }
      />

      <input
        className="input"
        type="number"
        min="0"
        placeholder="Gastado"
        value={value.spent}
        onChange={(event) =>
          onChange({
            ...value,
            spent: Number(event.target.value),
          })
        }
      />

      <input
        className="input md:col-span-2"
        type="month"
        value={value.month}
        onChange={(event) =>
          onChange({
            ...value,
            month: event.target.value,
          })
        }
      />
    </div>
  );
}

function BudgetFields({
  value,
  onChange,
}: {
  value: Budget;
  onChange: (value: Budget) => void;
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
        value={value.amount}
        onChange={(event) =>
          onChange({
            ...value,
            amount: Number(event.target.value),
          })
        }
      />

      <input
        className="input"
        type="number"
        min="0"
        value={value.spent}
        onChange={(event) =>
          onChange({
            ...value,
            spent: Number(event.target.value),
          })
        }
      />

      <input
        className="input md:col-span-2"
        type="month"
        value={value.month}
        onChange={(event) =>
          onChange({
            ...value,
            month: event.target.value,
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
      <div className="w-full max-w-xl rounded-[32px] border border-white/10 bg-slate-950 p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-black">{title}</h2>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-white/10 p-2 text-slate-300"
          >
            <X size={18} />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}