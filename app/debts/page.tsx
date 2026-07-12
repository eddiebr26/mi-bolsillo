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
  createDebt,
  deleteDebt,
  subscribeToDebts,
  updateDebt,
} from "@/services/debts";

import type {
  Debt,
  DebtKind,
  DebtStatus,
} from "@/types/debt";

type DebtFilter = "all" | DebtKind;
type StatusFilter = "all" | DebtStatus;

type DebtDraft = {
  kind: DebtKind;
  person: string;
  amount: number;
  paidAmount: number;
  dueDate: string;
  note: string;
  status: DebtStatus;
};

function getToday() {
  return new Date().toISOString().slice(0, 10);
}

function createEmptyDraft(): DebtDraft {
  return {
    kind: "i_owe",
    person: "",
    amount: 0,
    paidAmount: 0,
    dueDate: getToday(),
    note: "",
    status: "pending",
  };
}

export default function DebtsPage() {
  const { user } = useAuth();

  const [debts, setDebts] = useState<Debt[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [firebaseError, setFirebaseError] = useState<string | null>(
    null
  );

  const [search, setSearch] = useState("");
  const [debtFilter, setDebtFilter] =
    useState<DebtFilter>("all");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("all");

  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Debt | null>(null);
  const [deleting, setDeleting] = useState<Debt | null>(null);
  const [draft, setDraft] = useState<DebtDraft>(
    createEmptyDraft
  );

  useEffect(() => {
    if (!user) {
      setDebts([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setFirebaseError(null);

    const unsubscribe = subscribeToDebts(
      user.uid,
      (data) => {
        setDebts(data);
        setIsLoading(false);
      },
      (error) => {
        setFirebaseError(
          error.message || "No se pudieron cargar las deudas."
        );
        setIsLoading(false);
      }
    );

    return unsubscribe;
  }, [user]);

  const totals = useMemo(() => {
    const iOwe = debts
      .filter(
        (debt) =>
          debt.kind === "i_owe" && debt.status === "pending"
      )
      .reduce(
        (total, debt) =>
          total + Math.max(debt.amount - debt.paidAmount, 0),
        0
      );

    const theyOweMe = debts
      .filter(
        (debt) =>
          debt.kind === "they_owe_me" &&
          debt.status === "pending"
      )
      .reduce(
        (total, debt) =>
          total + Math.max(debt.amount - debt.paidAmount, 0),
        0
      );

    const paid = debts
      .filter((debt) => debt.status === "paid")
      .reduce((total, debt) => total + debt.amount, 0);

    return {
      iOwe,
      theyOweMe,
      paid,
      count: debts.length,
    };
  }, [debts]);

  const filteredDebts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return debts.filter((debt) => {
      const matchesSearch =
        debt.person.toLowerCase().includes(normalizedSearch) ||
        debt.note.toLowerCase().includes(normalizedSearch);

      const matchesKind =
        debtFilter === "all" || debt.kind === debtFilter;

      const matchesStatus =
        statusFilter === "all" ||
        debt.status === statusFilter;

      return matchesSearch && matchesKind && matchesStatus;
    });
  }, [debts, search, debtFilter, statusFilter]);

  async function handleCreateDebt() {
    if (!user || isSaving) return;

    if (!draft.person.trim() || draft.amount <= 0) {
      alert("Completa la persona o entidad y el monto.");
      return;
    }

    if (draft.paidAmount < 0) {
      alert("El monto pagado no puede ser negativo.");
      return;
    }

    if (draft.paidAmount > draft.amount) {
      alert("El monto pagado no puede superar la deuda.");
      return;
    }

    setIsSaving(true);
    setFirebaseError(null);

    try {
      const now = new Date().toISOString();

      const debt: Debt = {
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
        ownerId: user.uid,
        spaceId: "space-personal",
        kind: draft.kind,
        person: draft.person.trim(),
        amount: draft.amount,
        paidAmount: draft.paidAmount,
        dueDate: draft.dueDate,
        note: draft.note.trim(),
        status:
          draft.paidAmount >= draft.amount
            ? "paid"
            : draft.status,
      };

      await createDebt(user.uid, debt);

      setDraft(createEmptyDraft());
      setCreating(false);
    } catch (error) {
      setFirebaseError(
        error instanceof Error
          ? error.message
          : "No se pudo crear la deuda."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleUpdateDebt() {
    if (!editing || isSaving) return;

    if (!editing.person.trim() || editing.amount <= 0) {
      alert("Completa la persona o entidad y el monto.");
      return;
    }

    if (
      editing.paidAmount < 0 ||
      editing.paidAmount > editing.amount
    ) {
      alert("Revisa el monto pagado.");
      return;
    }

    setIsSaving(true);
    setFirebaseError(null);

    try {
      const updatedDebt: Debt = {
        ...editing,
        person: editing.person.trim(),
        note: editing.note.trim(),
        status:
          editing.paidAmount >= editing.amount
            ? "paid"
            : editing.status,
        updatedAt: new Date().toISOString(),
      };

      await updateDebt(updatedDebt.id, updatedDebt);
      setEditing(null);
    } catch (error) {
      setFirebaseError(
        error instanceof Error
          ? error.message
          : "No se pudo actualizar la deuda."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteDebt() {
    if (!deleting || isSaving) return;

    setIsSaving(true);
    setFirebaseError(null);

    try {
      await deleteDebt(deleting.id);
      setDeleting(null);
    } catch (error) {
      setFirebaseError(
        error instanceof Error
          ? error.message
          : "No se pudo eliminar la deuda."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function markAsPaid(debt: Debt) {
    if (isSaving) return;

    setIsSaving(true);
    setFirebaseError(null);

    try {
      await updateDebt(debt.id, {
        ...debt,
        paidAmount: debt.amount,
        status: "paid",
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      setFirebaseError(
        error instanceof Error
          ? error.message
          : "No se pudo marcar la deuda como pagada."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-8 text-white">
      <section className="mx-auto max-w-6xl">
        <Badge>Deudas en tiempo real</Badge>

        <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="text-4xl font-black">
              Control de deudas
            </h1>

            <p className="mt-2 text-slate-400">
              Controla lo que debes, lo que te deben y los pagos
              realizados.
            </p>
          </div>

          <Button
            type="button"
            onClick={() => setCreating(true)}
          >
            <Plus size={17} />
            Nueva deuda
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
            title="Total que debo"
            value={totals.iOwe}
            color="text-red-300"
          />

          <SummaryCard
            title="Total que me deben"
            value={totals.theyOweMe}
            color="text-emerald-300"
          />

          <SummaryCard
            title="Deudas pagadas"
            value={totals.paid}
            color="text-sky-300"
          />

          <SummaryCard
            title="Registros"
            value={totals.count}
            color="text-white"
            isMoney={false}
          />
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_auto_auto]">
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3">
            <Search size={18} className="text-slate-500" />

            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Buscar por persona o nota..."
              className="w-full bg-transparent text-sm text-white outline-none"
            />
          </div>

          <select
            value={debtFilter}
            onChange={(event) =>
              setDebtFilter(event.target.value as DebtFilter)
            }
            className="input"
          >
            <option value="all">Todas</option>
            <option value="i_owe">Lo que debo</option>
            <option value="they_owe_me">
              Lo que me deben
            </option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value as StatusFilter
              )
            }
            className="input"
          >
            <option value="all">Todos los estados</option>
            <option value="pending">Pendientes</option>
            <option value="paid">Pagadas</option>
          </select>
        </div>

        {isLoading ? (
          <AppCard className="mt-6">
            <p className="text-slate-300">
              Sincronizando deudas...
            </p>
          </AppCard>
        ) : (
          <div className="mt-6 space-y-3">
            {filteredDebts.length === 0 ? (
              <AppCard>
                <p className="text-slate-300">
                  No hay deudas para mostrar.
                </p>
              </AppCard>
            ) : (
              filteredDebts.map((debt) => {
                const remaining = Math.max(
                  debt.amount - debt.paidAmount,
                  0
                );

                const progress = Math.min(
                  100,
                  Math.round(
                    (debt.paidAmount / debt.amount) * 100
                  )
                );

                return (
                  <AppCard key={debt.id}>
                    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-lg font-bold text-white">
                            {debt.person}
                          </p>

                          <span
                            className={`rounded-full px-2 py-1 text-xs font-bold ${
                              debt.kind === "i_owe"
                                ? "bg-red-500/10 text-red-300"
                                : "bg-emerald-500/10 text-emerald-300"
                            }`}
                          >
                            {debt.kind === "i_owe"
                              ? "Debo"
                              : "Me deben"}
                          </span>

                          <span
                            className={`rounded-full px-2 py-1 text-xs font-bold ${
                              debt.status === "paid"
                                ? "bg-sky-500/10 text-sky-300"
                                : "bg-amber-500/10 text-amber-300"
                            }`}
                          >
                            {debt.status === "paid"
                              ? "Pagada"
                              : "Pendiente"}
                          </span>
                        </div>

                        <p className="mt-2 text-sm text-slate-400">
                          Vence: {debt.dueDate}
                        </p>

                        {debt.note ? (
                          <p className="mt-1 text-sm text-slate-500">
                            {debt.note}
                          </p>
                        ) : null}
                      </div>

                      <div className="flex items-center gap-2">
                        {debt.status === "pending" ? (
                          <button
                            type="button"
                            onClick={() => markAsPaid(debt)}
                            className="rounded-xl bg-emerald-500/10 p-2 text-emerald-300 transition hover:bg-emerald-500/20"
                            title="Marcar como pagada"
                          >
                            <CheckCircle2 size={17} />
                          </button>
                        ) : null}

                        <button
                          type="button"
                          onClick={() => setEditing(debt)}
                          className="rounded-xl bg-white/10 p-2 text-slate-300 transition hover:bg-white/15"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleting(debt)}
                          className="rounded-xl bg-red-500/10 p-2 text-red-300 transition hover:bg-red-500/20"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-5 grid gap-3 sm:grid-cols-3">
                      <MiniStat
                        label="Monto total"
                        value={debt.amount}
                      />

                      <MiniStat
                        label="Pagado"
                        value={debt.paidAmount}
                      />

                      <MiniStat
                        label="Pendiente"
                        value={remaining}
                      />
                    </div>

                    <div className="mt-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-400">
                          Progreso de pago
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
          title="Nueva deuda"
          onClose={() => setCreating(false)}
        >
          <DebtDraftFields
            value={draft}
            onChange={setDraft}
          />

          <Button
            className="mt-5 w-full"
            onClick={handleCreateDebt}
            disabled={isSaving}
          >
            {isSaving ? "Guardando..." : "Guardar deuda"}
          </Button>
        </Modal>
      ) : null}

      {editing ? (
        <Modal
          title="Editar deuda"
          onClose={() => setEditing(null)}
        >
          <DebtFields
            value={editing}
            onChange={setEditing}
          />

          <Button
            className="mt-5 w-full"
            onClick={handleUpdateDebt}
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
          title="Eliminar deuda"
          onClose={() => setDeleting(null)}
        >
          <p className="text-slate-300">
            ¿Seguro que quieres eliminar la deuda de{" "}
            <strong>{deleting.person}</strong>? Esta acción no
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
              onClick={handleDeleteDebt}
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
        {isMoney
          ? `RD$${value.toLocaleString("es-DO")}`
          : value}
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

function DebtDraftFields({
  value,
  onChange,
}: {
  value: DebtDraft;
  onChange: (value: DebtDraft) => void;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <input
        className="input"
        placeholder="Persona o entidad"
        value={value.person}
        onChange={(event) =>
          onChange({
            ...value,
            person: event.target.value,
          })
        }
      />

      <select
        className="input"
        value={value.kind}
        onChange={(event) =>
          onChange({
            ...value,
            kind: event.target.value as DebtKind,
          })
        }
      >
        <option value="i_owe">Yo debo</option>
        <option value="they_owe_me">Me deben</option>
      </select>

      <input
        className="input"
        type="number"
        min="0"
        placeholder="Monto total"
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
        placeholder="Monto pagado"
        value={value.paidAmount}
        onChange={(event) =>
          onChange({
            ...value,
            paidAmount: Number(event.target.value),
          })
        }
      />

      <input
        className="input"
        type="date"
        value={value.dueDate}
        onChange={(event) =>
          onChange({
            ...value,
            dueDate: event.target.value,
          })
        }
      />

      <select
        className="input"
        value={value.status}
        onChange={(event) =>
          onChange({
            ...value,
            status: event.target.value as DebtStatus,
          })
        }
      >
        <option value="pending">Pendiente</option>
        <option value="paid">Pagada</option>
      </select>

      <textarea
        className="input min-h-24 md:col-span-2"
        placeholder="Nota"
        value={value.note}
        onChange={(event) =>
          onChange({
            ...value,
            note: event.target.value,
          })
        }
      />
    </div>
  );
}

function DebtFields({
  value,
  onChange,
}: {
  value: Debt;
  onChange: (value: Debt) => void;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <input
        className="input"
        value={value.person}
        onChange={(event) =>
          onChange({
            ...value,
            person: event.target.value,
          })
        }
      />

      <select
        className="input"
        value={value.kind}
        onChange={(event) =>
          onChange({
            ...value,
            kind: event.target.value as DebtKind,
          })
        }
      >
        <option value="i_owe">Yo debo</option>
        <option value="they_owe_me">Me deben</option>
      </select>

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
        value={value.paidAmount}
        onChange={(event) =>
          onChange({
            ...value,
            paidAmount: Number(event.target.value),
          })
        }
      />

      <input
        className="input"
        type="date"
        value={value.dueDate}
        onChange={(event) =>
          onChange({
            ...value,
            dueDate: event.target.value,
          })
        }
      />

      <select
        className="input"
        value={value.status}
        onChange={(event) =>
          onChange({
            ...value,
            status: event.target.value as DebtStatus,
          })
        }
      >
        <option value="pending">Pendiente</option>
        <option value="paid">Pagada</option>
      </select>

      <textarea
        className="input min-h-24 md:col-span-2"
        value={value.note}
        onChange={(event) =>
          onChange({
            ...value,
            note: event.target.value,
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