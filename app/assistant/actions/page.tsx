"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bot,
  CheckCircle2,
  CircleX,
  Clock3,
  Trash2,
  XCircle,
} from "lucide-react";

import { AppCard } from "@/components/ui/AppCard";
import { Badge } from "@/components/ui/Badge";
import { useAuth } from "@/hooks/useAuth";

import {
  clearAssistantActionLogs,
  subscribeToAssistantActionLogs,
  type AssistantActionLog,
  type AssistantActionStatus,
} from "@/services/assistantActionLogs";

import type { AssistantAction } from "@/lib/assistant/actions";

type StatusFilter =
  | "all"
  | AssistantActionStatus;

const actionLabels: Record<AssistantAction, string> = {
  none: "Sin acción",
  create_debt: "Crear deuda",
  create_goal: "Crear meta",
  create_budget: "Crear presupuesto",
  create_income: "Registrar ingreso",
  create_expense: "Registrar gasto",
};

const statusLabels: Record<
  AssistantActionStatus,
  string
> = {
  completed: "Completada",
  failed: "Fallida",
  cancelled: "Cancelada",
};

const dateFormatter = new Intl.DateTimeFormat("es-DO", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export default function AssistantActionsPage() {
  const { user } = useAuth();

  const [logs, setLogs] = useState<
    AssistantActionLog[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);
  const [filter, setFilter] =
    useState<StatusFilter>("all");

  const [error, setError] = useState<
    string | null
  >(null);

  useEffect(() => {
    if (!user) {
      setLogs([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const unsubscribe =
      subscribeToAssistantActionLogs(
        user.uid,
        (data) => {
          setLogs(data);
          setLoading(false);
        },
        (subscriptionError) => {
          setError(subscriptionError.message);
          setLoading(false);
        }
      );

    return unsubscribe;
  }, [user]);

  const filteredLogs = useMemo(() => {
    if (filter === "all") {
      return logs;
    }

    return logs.filter(
      (log) => log.status === filter
    );
  }, [logs, filter]);

  const totals = useMemo(() => {
    return {
      completed: logs.filter(
        (log) => log.status === "completed"
      ).length,

      failed: logs.filter(
        (log) => log.status === "failed"
      ).length,

      cancelled: logs.filter(
        (log) => log.status === "cancelled"
      ).length,
    };
  }, [logs]);

  async function handleClearLogs(): Promise<void> {
    if (!user || clearing || logs.length === 0) {
      return;
    }

    const confirmed = window.confirm(
      "¿Quieres borrar todo el historial de acciones de Bolsi?"
    );

    if (!confirmed) {
      return;
    }

    setClearing(true);
    setError(null);

    try {
      await clearAssistantActionLogs(user.uid);
    } catch (clearError) {
      setError(
        clearError instanceof Error
          ? clearError.message
          : "No se pudo borrar el historial."
      );
    } finally {
      setClearing(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#07111f] text-white">
        Cargando acciones de Bolsi...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-8 text-white">
      <section className="mx-auto max-w-6xl">
        <Badge>Actividad de Bolsi</Badge>

        <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="text-4xl font-black">
              Historial de acciones
            </h1>

            <p className="mt-2 text-slate-400">
              Revisa todo lo que Bolsi creó, canceló o
              no pudo completar.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              void handleClearLogs()
            }
            disabled={
              clearing || logs.length === 0
            }
            className="flex items-center gap-2 rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 size={17} />

            {clearing
              ? "Borrando..."
              : "Borrar historial"}
          </button>
        </div>

        {error ? (
          <AppCard className="mt-6 border border-red-400/20 bg-red-500/10">
            <p className="text-sm text-red-200">
              {error}
            </p>
          </AppCard>
        ) : null}

        <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Total"
            value={logs.length}
            icon={Bot}
            tone="sky"
          />

          <SummaryCard
            title="Completadas"
            value={totals.completed}
            icon={CheckCircle2}
            tone="emerald"
          />

          <SummaryCard
            title="Fallidas"
            value={totals.failed}
            icon={XCircle}
            tone="red"
          />

          <SummaryCard
            title="Canceladas"
            value={totals.cancelled}
            icon={CircleX}
            tone="amber"
          />
        </section>

        <div className="mt-6 flex flex-wrap gap-2">
          <FilterButton
            active={filter === "all"}
            onClick={() => setFilter("all")}
          >
            Todas
          </FilterButton>

          <FilterButton
            active={filter === "completed"}
            onClick={() =>
              setFilter("completed")
            }
          >
            Completadas
          </FilterButton>

          <FilterButton
            active={filter === "failed"}
            onClick={() => setFilter("failed")}
          >
            Fallidas
          </FilterButton>

          <FilterButton
            active={filter === "cancelled"}
            onClick={() =>
              setFilter("cancelled")
            }
          >
            Canceladas
          </FilterButton>
        </div>

        <div className="mt-6 space-y-4">
          {filteredLogs.length === 0 ? (
            <AppCard>
              <div className="flex flex-col items-center py-10 text-center">
                <Bot
                  size={36}
                  className="text-slate-600"
                />

                <p className="mt-4 font-bold">
                  No hay acciones para mostrar
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  Las acciones ejecutadas por Bolsi
                  aparecerán aquí.
                </p>
              </div>
            </AppCard>
          ) : (
            filteredLogs.map((log) => (
              <ActionLogCard
                key={log.id}
                log={log}
              />
            ))
          )}
        </div>
      </section>
    </main>
  );
}

function ActionLogCard({
  log,
}: {
  log: AssistantActionLog;
}) {
  const statusStyle = getStatusStyle(
    log.status
  );

  return (
    <AppCard
      className={`border ${statusStyle.border}`}
    >
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div className="flex items-start gap-4">
          <div
            className={`rounded-2xl p-3 ${statusStyle.icon}`}
          >
            <statusStyle.Icon size={20} />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-black text-white">
                {actionLabels[log.action]}
              </h2>

              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle.badge}`}
              >
                {statusLabels[log.status]}
              </span>
            </div>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              {log.message}
            </p>

            <p className="mt-3 text-xs text-slate-600">
              {formatDate(log.createdAt)}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 md:min-w-64">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Datos utilizados
          </p>

          <div className="mt-3 space-y-2">
            {formatActionData(log.data).map(
              ([label, value]) => (
                <div
                  key={`${label}-${value}`}
                  className="flex items-start justify-between gap-4 text-sm"
                >
                  <span className="text-slate-500">
                    {label}
                  </span>

                  <span className="text-right font-semibold text-slate-200">
                    {value}
                  </span>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </AppCard>
  );
}

function SummaryCard({
  title,
  value,
  icon: Icon,
  tone,
}: {
  title: string;
  value: number;
  icon: typeof Bot;
  tone: "sky" | "emerald" | "red" | "amber";
}) {
  const tones = {
    sky: "bg-sky-500/15 text-sky-300",
    emerald:
      "bg-emerald-500/15 text-emerald-300",
    red: "bg-red-500/15 text-red-300",
    amber: "bg-amber-500/15 text-amber-300",
  };

  return (
    <AppCard>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-400">
            {title}
          </p>

          <p className="mt-3 text-3xl font-black">
            {value}
          </p>
        </div>

        <div
          className={`rounded-2xl p-3 ${tones[tone]}`}
        >
          <Icon size={20} />
        </div>
      </div>
    </AppCard>
  );
}

function FilterButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
        active
          ? "bg-emerald-500 text-slate-950"
          : "border border-white/10 bg-white/5 text-slate-300"
      }`}
    >
      {children}
    </button>
  );
}

function getStatusStyle(
  status: AssistantActionStatus
) {
  const styles = {
    completed: {
      Icon: CheckCircle2,
      border: "border-emerald-400/20",
      icon: "bg-emerald-500/15 text-emerald-300",
      badge:
        "bg-emerald-500/10 text-emerald-300",
    },

    failed: {
      Icon: XCircle,
      border: "border-red-400/20",
      icon: "bg-red-500/15 text-red-300",
      badge: "bg-red-500/10 text-red-300",
    },

    cancelled: {
      Icon: Clock3,
      border: "border-amber-400/20",
      icon: "bg-amber-500/15 text-amber-300",
      badge: "bg-amber-500/10 text-amber-300",
    },
  };

  return styles[status];
}

function formatActionData(
  data: AssistantActionLog["data"]
): Array<[string, string]> {
  const values: Array<[string, string]> = [];

  Object.entries(data).forEach(
    ([key, value]) => {
      if (
        value === undefined ||
        value === null ||
        value === ""
      ) {
        return;
      }

      values.push([
        formatFieldName(key),
        formatFieldValue(key, value),
      ]);
    }
  );

  if (values.length === 0) {
    return [["Información", "Sin detalles"]];
  }

  return values;
}

function formatFieldName(key: string): string {
  const labels: Record<string, string> = {
    person: "Persona",
    amount: "Monto",
    dueDate: "Vencimiento",
    note: "Nota",
    name: "Nombre",
    category: "Categoría",
    targetAmount: "Objetivo",
    deadline: "Fecha límite",
    month: "Mes",
    title: "Título",
    date: "Fecha",
  };

  return labels[key] ?? key;
}

function formatFieldValue(
  key: string,
  value: unknown
): string {
  if (
    key === "amount" ||
    key === "targetAmount"
  ) {
    const amount = Number(value);

    if (Number.isFinite(amount)) {
      return `RD$${amount.toLocaleString(
        "es-DO"
      )}`;
    }
  }

  return String(value);
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return dateFormatter.format(date);
}