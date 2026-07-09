"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, Pencil, Plus, Search, Trash2, X } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { AppCard } from "@/components/ui/AppCard";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import {
  createMovement as createMovementService,
  deleteMovement as deleteMovementService,
  listMovements,
  updateMovement as updateMovementService,
} from "@/services/movements";
import type { Movement } from "@/types/movement";

type FilterType = "all" | "income" | "expense";
type SortType = "newest" | "oldest" | "highest" | "lowest" | "az" | "za";

type DraftMovement = {
  title: string;
  category: string;
  amount: number;
  date: string;
  type: "income" | "expense";
};

function getToday() {
  return new Date().toISOString().slice(0, 10);
}

const emptyDraft: DraftMovement = {
  title: "",
  category: "",
  amount: 0,
  date: getToday(),
  type: "expense",
};

export default function MovementsPage() {
  const { user } = useAuth();

  const [movements, setMovements] = useState<Movement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<FilterType>("all");
  const [sortType, setSortType] = useState<SortType>("newest");
  const [editing, setEditing] = useState<Movement | null>(null);
  const [deleting, setDeleting] = useState<Movement | null>(null);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState<DraftMovement>(emptyDraft);

  useEffect(() => {
    async function loadMovements() {
      if (!user) {
        setMovements([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);

      try {
        const data = await listMovements(user.uid);
        setMovements(data);
      } finally {
        setIsLoading(false);
      }
    }

    void loadMovements();
  }, [user]);

  const totals = useMemo(() => {
    const incomeItems = movements.filter((m) => m.type === "income");
    const expenseItems = movements.filter((m) => m.type === "expense");

    const income = incomeItems.reduce((t, m) => t + m.amount, 0);
    const expenses = expenseItems.reduce((t, m) => t + m.amount, 0);

    return {
      income,
      expenses,
      balance: income - expenses,
      count: movements.length,
      avgIncome: incomeItems.length ? income / incomeItems.length : 0,
      avgExpense: expenseItems.length ? expenses / expenseItems.length : 0,
    };
  }, [movements]);

  const filteredMovements = useMemo(() => {
    return movements
      .filter((movement) => {
        const matchesSearch =
          movement.title.toLowerCase().includes(search.toLowerCase()) ||
          movement.category.toLowerCase().includes(search.toLowerCase());

        const matchesType =
          filterType === "all" || movement.type === filterType;

        return matchesSearch && matchesType;
      })
      .sort((a, b) => {
        if (sortType === "newest") {
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        }

        if (sortType === "oldest") {
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        }

        if (sortType === "highest") return b.amount - a.amount;
        if (sortType === "lowest") return a.amount - b.amount;
        if (sortType === "az") return a.title.localeCompare(b.title);

        return b.title.localeCompare(a.title);
      });
  }, [movements, search, filterType, sortType]);

  async function createMovement() {
    if (!user) return;

    if (!draft.title.trim() || !draft.category.trim() || draft.amount <= 0) {
      alert("Completa título, categoría y monto.");
      return;
    }

    const newMovement: Movement = {
      id: crypto.randomUUID(),
      title: draft.title.trim(),
      category: draft.category.trim(),
      amount: draft.amount,
      date: draft.date,
      type: draft.type,
      createdBy: user.uid,
      ownerId: user.uid,
      spaceId: "space-personal",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tags: [],
    };

    const savedMovement = await createMovementService(user.uid, newMovement);

    setMovements((current) => [savedMovement, ...current]);
    setDraft({ ...emptyDraft, date: getToday() });
    setCreating(false);
  }

  async function updateMovement() {
    if (!editing) return;

    const updatedMovement: Movement = {
      ...editing,
      updatedAt: new Date().toISOString(),
    };

    await updateMovementService(updatedMovement.id, updatedMovement);

    setMovements((current) =>
      current.map((movement) =>
        movement.id === updatedMovement.id ? updatedMovement : movement
      )
    );

    setEditing(null);
  }

  async function confirmDelete() {
    if (!deleting) return;

    await deleteMovementService(deleting.id);

    setMovements((current) =>
      current.filter((movement) => movement.id !== deleting.id)
    );

    setDeleting(null);
  }

  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-8 text-white">
      <section className="mx-auto max-w-6xl">
        <Badge>Movimientos Premium</Badge>

        <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="text-4xl font-black">Movimientos</h1>
            <p className="mt-2 text-slate-400">
              Crea, busca, filtra, ordena, edita y controla tu dinero.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setCreating(true)}>
              <Plus size={17} /> Nuevo
            </Button>

            <Button variant="ghost">
              <Download size={17} /> PDF
            </Button>

            <Button variant="ghost">
              <Download size={17} /> Excel
            </Button>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <Summary title="Ingresos" value={totals.income} color="text-emerald-300" />
          <Summary title="Gastos" value={totals.expenses} color="text-red-300" />
          <Summary title="Balance" value={totals.balance} color="text-sky-300" />
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <Summary title="Movimientos" value={totals.count} color="text-white" isMoney={false} />
          <Summary title="Promedio ingresos" value={totals.avgIncome} color="text-emerald-300" />
          <Summary title="Promedio gastos" value={totals.avgExpense} color="text-red-300" />
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_auto_auto]">
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3">
            <Search size={18} className="text-slate-500" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar por título o categoría..."
              className="w-full bg-transparent text-sm text-white outline-none"
            />
          </div>

          <select
            value={filterType}
            onChange={(event) => setFilterType(event.target.value as FilterType)}
            className="input"
          >
            <option value="all">Todos</option>
            <option value="income">Ingresos</option>
            <option value="expense">Gastos</option>
          </select>

          <select
            value={sortType}
            onChange={(event) => setSortType(event.target.value as SortType)}
            className="input"
          >
            <option value="newest">Más reciente</option>
            <option value="oldest">Más antiguo</option>
            <option value="highest">Mayor monto</option>
            <option value="lowest">Menor monto</option>
            <option value="az">A → Z</option>
            <option value="za">Z → A</option>
          </select>
        </div>

        {isLoading ? (
          <AppCard className="mt-6">
            <p className="text-slate-300">Cargando movimientos...</p>
          </AppCard>
        ) : null}

        {!isLoading ? (
          <div className="mt-6 space-y-3">
            {filteredMovements.length === 0 ? (
              <AppCard>
                <p className="text-slate-300">No hay movimientos para mostrar.</p>
              </AppCard>
            ) : (
              filteredMovements.map((movement) => (
                <AppCard
                  key={movement.id}
                  className="flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-bold text-white">{movement.title}</p>
                    <p className="text-sm text-slate-400">
                      {movement.category} · {movement.date}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <p
                      className={
                        movement.type === "income"
                          ? "font-black text-emerald-300"
                          : "font-black text-red-300"
                      }
                    >
                      {movement.type === "income" ? "+" : "-"} RD$
                      {movement.amount.toLocaleString("es-DO")}
                    </p>

                    <button
                      type="button"
                      onClick={() => setEditing(movement)}
                      className="rounded-xl bg-white/10 p-2 text-slate-300"
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleting(movement)}
                      className="rounded-xl bg-red-500/10 p-2 text-red-300"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </AppCard>
              ))
            )}
          </div>
        ) : null}
      </section>

      {creating && (
        <Modal title="Nuevo movimiento" onClose={() => setCreating(false)}>
          <div className="grid gap-4 md:grid-cols-2">
            <input
              className="input"
              placeholder="Título"
              value={draft.title}
              onChange={(event) =>
                setDraft({ ...draft, title: event.target.value })
              }
            />

            <input
              className="input"
              placeholder="Categoría"
              value={draft.category}
              onChange={(event) =>
                setDraft({ ...draft, category: event.target.value })
              }
            />

            <input
              className="input"
              type="number"
              placeholder="Monto"
              value={draft.amount}
              onChange={(event) =>
                setDraft({ ...draft, amount: Number(event.target.value) })
              }
            />

            <input
              className="input"
              type="date"
              value={draft.date}
              onChange={(event) =>
                setDraft({ ...draft, date: event.target.value })
              }
            />

            <select
              className="input"
              value={draft.type}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  type: event.target.value as "income" | "expense",
                })
              }
            >
              <option value="income">Ingreso</option>
              <option value="expense">Gasto</option>
            </select>
          </div>

          <Button className="mt-5 w-full" onClick={createMovement}>
            Guardar movimiento
          </Button>
        </Modal>
      )}

      {editing && (
        <Modal title="Editar movimiento" onClose={() => setEditing(null)}>
          <div className="grid gap-4 md:grid-cols-2">
            <input
              className="input"
              value={editing.title}
              onChange={(event) =>
                setEditing({ ...editing, title: event.target.value })
              }
            />

            <input
              className="input"
              value={editing.category}
              onChange={(event) =>
                setEditing({ ...editing, category: event.target.value })
              }
            />

            <input
              className="input"
              type="number"
              value={editing.amount}
              onChange={(event) =>
                setEditing({ ...editing, amount: Number(event.target.value) })
              }
            />

            <input
              className="input"
              type="date"
              value={editing.date}
              onChange={(event) =>
                setEditing({ ...editing, date: event.target.value })
              }
            />

            <select
              className="input"
              value={editing.type}
              onChange={(event) =>
                setEditing({
                  ...editing,
                  type: event.target.value as "income" | "expense",
                })
              }
            >
              <option value="income">Ingreso</option>
              <option value="expense">Gasto</option>
            </select>
          </div>

          <Button className="mt-5 w-full" onClick={updateMovement}>
            Guardar cambios
          </Button>
        </Modal>
      )}

      {deleting && (
        <Modal title="Eliminar movimiento" onClose={() => setDeleting(null)}>
          <p className="text-slate-300">
            ¿Seguro que quieres eliminar <strong>{deleting.title}</strong>? Esta
            acción no se puede deshacer.
          </p>

          <div className="mt-5 flex gap-3">
            <Button
              variant="ghost"
              className="w-full"
              onClick={() => setDeleting(null)}
            >
              Cancelar
            </Button>

            <Button variant="danger" className="w-full" onClick={confirmDelete}>
              Eliminar
            </Button>
          </div>
        </Modal>
      )}
    </main>
  );
}

function Summary({
  title,
  value,
  color,
  isMoney = true,
}: {
  title: string;
  value: number;
  color: string;
  isMoney?: boolean;
}) {
  return (
    <AppCard>
      <p className="text-sm text-slate-400">{title}</p>
      <h2 className={`mt-2 text-3xl font-black ${color}`}>
        {isMoney ? `RD$${value.toLocaleString("es-DO")}` : value}
      </h2>
    </AppCard>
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