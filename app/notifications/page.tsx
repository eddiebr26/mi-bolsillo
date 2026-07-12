"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Bell,
  Check,
  CheckCircle2,
  CircleDollarSign,
  PiggyBank,
  ReceiptText,
  Target,
} from "lucide-react";

import { AppCard } from "@/components/ui/AppCard";
import { Badge } from "@/components/ui/Badge";
import { useData } from "@/hooks/useData";

type NotificationLevel = "info" | "warning" | "danger" | "success";

type FinancialNotification = {
  id: string;
  title: string;
  message: string;
  date: string;
  level: NotificationLevel;
  category: "debt" | "budget" | "goal" | "cashflow";
};

const currencyFormatter = new Intl.NumberFormat("es-DO", {
  style: "currency",
  currency: "DOP",
  maximumFractionDigits: 0,
});

export default function NotificationsPage() {
  const { loading, movements, debts, goals, budgets } = useData();

  const [readIds, setReadIds] = useState<string[]>([]);

  const notifications = useMemo<FinancialNotification[]>(() => {
    const result: FinancialNotification[] = [];
    const today = startOfDay(new Date());

    const income = movements
      .filter((movement) => movement.type === "income")
      .reduce((total, movement) => total + movement.amount, 0);

    const expenses = movements
      .filter((movement) => movement.type === "expense")
      .reduce((total, movement) => total + movement.amount, 0);

    if (expenses > income && income > 0) {
      result.push({
        id: "cashflow-negative",
        title: "Tus gastos superan tus ingresos",
        message: `Has gastado ${currencyFormatter.format(
          expenses - income
        )} más de lo que has recibido.`,
        date: new Date().toISOString(),
        level: "danger",
        category: "cashflow",
      });
    }

    debts
      .filter((debt) => debt.status === "pending" && debt.dueDate)
      .forEach((debt) => {
        const dueDate = startOfDay(
          new Date(`${debt.dueDate}T00:00:00`)
        );

        const daysRemaining = differenceInDays(dueDate, today);

        const remainingAmount = Math.max(
          debt.amount - debt.paidAmount,
          0
        );

        if (daysRemaining < 0) {
          result.push({
            id: `debt-overdue-${debt.id}`,
            title: `Deuda vencida: ${debt.person}`,
            message: `Tienes ${currencyFormatter.format(
              remainingAmount
            )} pendiente desde hace ${Math.abs(
              daysRemaining
            )} día(s).`,
            date: debt.dueDate,
            level: "danger",
            category: "debt",
          });

          return;
        }

        if (daysRemaining <= 7) {
          result.push({
            id: `debt-upcoming-${debt.id}`,
            title: `Pago próximo: ${debt.person}`,
            message:
              daysRemaining === 0
                ? `Vence hoy por ${currencyFormatter.format(
                    remainingAmount
                  )}.`
                : `Vence en ${daysRemaining} día(s) por ${currencyFormatter.format(
                    remainingAmount
                  )}.`,
            date: debt.dueDate,
            level: daysRemaining <= 2 ? "danger" : "warning",
            category: "debt",
          });
        }
      });

    budgets.forEach((budget) => {
      if (budget.amount <= 0) return;

      const usage = Math.round(
        (budget.spent / budget.amount) * 100
      );

      if (usage >= 100) {
        result.push({
          id: `budget-exceeded-${budget.id}`,
          title: `Presupuesto superado: ${budget.name}`,
          message: `Has utilizado ${usage}% del presupuesto de ${budget.category}.`,
          date: budget.updatedAt,
          level: "danger",
          category: "budget",
        });

        return;
      }

      if (usage >= 80) {
        result.push({
          id: `budget-warning-${budget.id}`,
          title: `Presupuesto cerca del límite`,
          message: `${budget.name} ya está al ${usage}%. Te quedan ${currencyFormatter.format(
            Math.max(budget.amount - budget.spent, 0)
          )}.`,
          date: budget.updatedAt,
          level: "warning",
          category: "budget",
        });
      }
    });

    goals.forEach((goal) => {
      if (goal.targetAmount <= 0) return;

      const progress = Math.round(
        (goal.currentAmount / goal.targetAmount) * 100
      );

      if (progress >= 100) {
        result.push({
          id: `goal-completed-${goal.id}`,
          title: `Meta completada: ${goal.name}`,
          message: `Alcanzaste tu objetivo de ${currencyFormatter.format(
            goal.targetAmount
          )}.`,
          date: goal.updatedAt,
          level: "success",
          category: "goal",
        });

        return;
      }

      if (progress >= 75) {
        result.push({
          id: `goal-progress-${goal.id}`,
          title: `Estás cerca de completar una meta`,
          message: `${goal.name} está al ${progress}%. Te faltan ${currencyFormatter.format(
            goal.targetAmount - goal.currentAmount
          )}.`,
          date: goal.updatedAt,
          level: "info",
          category: "goal",
        });
      }
    });

    if (
      result.length === 0 &&
      movements.length > 0
    ) {
      result.push({
        id: "financial-status-good",
        title: "Tus finanzas están bajo control",
        message:
          "No tienes alertas importantes en este momento.",
        date: new Date().toISOString(),
        level: "success",
        category: "cashflow",
      });
    }

    return result.sort(
      (a, b) =>
        new Date(b.date).getTime() -
        new Date(a.date).getTime()
    );
  }, [movements, debts, goals, budgets]);

  const unreadCount = notifications.filter(
    (notification) => !readIds.includes(notification.id)
  ).length;

  function markAsRead(id: string) {
    setReadIds((current) =>
      current.includes(id) ? current : [...current, id]
    );
  }

  function markAllAsRead() {
    setReadIds(notifications.map((notification) => notification.id));
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#07111f] text-white">
        Analizando tus finanzas...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-8 text-white">
      <section className="mx-auto max-w-5xl">
        <Badge>Alertas automáticas</Badge>

        <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="text-4xl font-black">
              Notificaciones financieras
            </h1>

            <p className="mt-2 text-slate-400">
              Alertas generadas automáticamente según tus datos.
            </p>
          </div>

          <button
            type="button"
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
            className="flex items-center gap-2 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-300 disabled:opacity-40"
          >
            <Check size={17} />
            Marcar todas como leídas
          </button>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <AppCard>
            <p className="text-sm text-slate-400">
              Notificaciones
            </p>

            <p className="mt-2 text-3xl font-black">
              {notifications.length}
            </p>
          </AppCard>

          <AppCard>
            <p className="text-sm text-slate-400">
              Sin leer
            </p>

            <p className="mt-2 text-3xl font-black text-amber-300">
              {unreadCount}
            </p>
          </AppCard>

          <AppCard>
            <p className="text-sm text-slate-400">
              Alertas críticas
            </p>

            <p className="mt-2 text-3xl font-black text-red-300">
              {
                notifications.filter(
                  (notification) =>
                    notification.level === "danger"
                ).length
              }
            </p>
          </AppCard>
        </div>

        <div className="mt-6 space-y-4">
          {notifications.length === 0 ? (
            <AppCard>
              <div className="flex flex-col items-center py-8 text-center">
                <Bell
                  size={32}
                  className="text-slate-500"
                />

                <p className="mt-4 font-bold">
                  No hay notificaciones
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  Las alertas aparecerán automáticamente cuando
                  registres información financiera.
                </p>
              </div>
            </AppCard>
          ) : (
            notifications.map((notification) => {
              const isRead = readIds.includes(notification.id);
              const Icon = notificationIcon(
                notification.category
              );

              return (
                <AppCard
                  key={notification.id}
                  className={
                    isRead
                      ? "opacity-60"
                      : notificationBorder(
                          notification.level
                        )
                  }
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`rounded-2xl p-3 ${notificationIconStyle(
                        notification.level
                      )}`}
                    >
                      <Icon size={20} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div>
                          <p className="font-black text-white">
                            {notification.title}
                          </p>

                          <p className="mt-2 text-sm leading-6 text-slate-400">
                            {notification.message}
                          </p>

                          <p className="mt-3 text-xs text-slate-600">
                            {formatNotificationDate(
                              notification.date
                            )}
                          </p>
                        </div>

                        {!isRead ? (
                          <button
                            type="button"
                            onClick={() =>
                              markAsRead(notification.id)
                            }
                            className="shrink-0 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold text-slate-300"
                          >
                            Marcar como leída
                          </button>
                        ) : (
                          <span className="flex items-center gap-1 text-xs text-emerald-300">
                            <CheckCircle2 size={14} />
                            Leída
                          </span>
                        )}
                      </div>
                    </div>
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

function notificationIcon(
  category: FinancialNotification["category"]
) {
  const icons = {
    debt: ReceiptText,
    budget: PiggyBank,
    goal: Target,
    cashflow: CircleDollarSign,
  };

  return icons[category] ?? Bell;
}

function notificationIconStyle(level: NotificationLevel) {
  const styles = {
    info: "bg-sky-500/15 text-sky-300",
    warning: "bg-amber-500/15 text-amber-300",
    danger: "bg-red-500/15 text-red-300",
    success: "bg-emerald-500/15 text-emerald-300",
  };

  return styles[level];
}

function notificationBorder(level: NotificationLevel) {
  const styles = {
    info: "border-sky-400/20",
    warning: "border-amber-400/20",
    danger: "border-red-400/20",
    success: "border-emerald-400/20",
  };

  return styles[level];
}

function formatNotificationDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("es-DO", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function startOfDay(date: Date) {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );
}

function differenceInDays(first: Date, second: Date) {
  const millisecondsPerDay = 1000 * 60 * 60 * 24;

  return Math.round(
    (first.getTime() - second.getTime()) /
      millisecondsPerDay
  );
}