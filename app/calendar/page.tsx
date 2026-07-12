"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CircleDollarSign,
  Flag,
  PiggyBank,
  ReceiptText,
  Target,
  WalletCards,
} from "lucide-react";

import { AppCard } from "@/components/ui/AppCard";
import { Badge } from "@/components/ui/Badge";
import { useData } from "@/hooks/useData";

type FinancialEventType =
  | "debt"
  | "goal"
  | "budget"
  | "income"
  | "expense";

type FinancialEvent = {
  id: string;
  date: string;
  title: string;
  description: string;
  amount: number;
  type: FinancialEventType;
};

const currencyFormatter = new Intl.NumberFormat("es-DO", {
  style: "currency",
  currency: "DOP",
  maximumFractionDigits: 0,
});

const monthFormatter = new Intl.DateTimeFormat("es-DO", {
  month: "long",
  year: "numeric",
});

const fullDateFormatter = new Intl.DateTimeFormat("es-DO", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const shortDateFormatter = new Intl.DateTimeFormat("es-DO", {
  day: "numeric",
  month: "short",
});

const weekDays = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

export default function CalendarPage() {
  const { loading, movements, debts, goals, budgets } = useData();

  const [currentMonth, setCurrentMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const [selectedDate, setSelectedDate] = useState(() =>
    formatDateKey(new Date())
  );

  const events = useMemo<FinancialEvent[]>(() => {
    const result: FinancialEvent[] = [];

    movements.forEach((movement) => {
      result.push({
        id: `movement-${movement.id}`,
        date: movement.date,
        title: movement.title,
        description: movement.category,
        amount: movement.amount,
        type:
          movement.type === "income"
            ? "income"
            : "expense",
      });
    });

    debts.forEach((debt) => {
      if (debt.status !== "pending" || !debt.dueDate) return;

      result.push({
        id: `debt-${debt.id}`,
        date: debt.dueDate,
        title:
          debt.kind === "i_owe"
            ? `Pago: ${debt.person}`
            : `Cobro: ${debt.person}`,
        description:
          debt.note ||
          (debt.kind === "i_owe"
            ? "Deuda por pagar"
            : "Dinero por cobrar"),
        amount: Math.max(
          debt.amount - debt.paidAmount,
          0
        ),
        type: "debt",
      });
    });

    goals.forEach((goal) => {
      if (
        goal.currentAmount >= goal.targetAmount ||
        !goal.deadline
      ) {
        return;
      }

      result.push({
        id: `goal-${goal.id}`,
        date: goal.deadline,
        title: `Meta: ${goal.name}`,
        description: `${goal.category} · faltan ${currencyFormatter.format(
          Math.max(
            goal.targetAmount - goal.currentAmount,
            0
          )
        )}`,
        amount: goal.targetAmount,
        type: "goal",
      });
    });

    budgets.forEach((budget) => {
      const date = normalizeBudgetMonth(budget.month);

      if (!date) return;

      result.push({
        id: `budget-${budget.id}`,
        date,
        title: `Presupuesto: ${budget.name}`,
        description: `${budget.category} · usado ${currencyFormatter.format(
          budget.spent
        )} de ${currencyFormatter.format(
          budget.amount
        )}`,
        amount: budget.amount,
        type: "budget",
      });
    });

    return result.sort(
      (a, b) =>
        parseDate(a.date).getTime() -
        parseDate(b.date).getTime()
    );
  }, [movements, debts, goals, budgets]);

  const calendarDays = useMemo(
    () => buildCalendarDays(currentMonth),
    [currentMonth]
  );

  const selectedEvents = useMemo(
    () =>
      events.filter(
        (event) => event.date === selectedDate
      ),
    [events, selectedDate]
  );

  const monthEvents = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    return events.filter((event) => {
      const date = parseDate(event.date);

      return (
        date.getFullYear() === year &&
        date.getMonth() === month
      );
    });
  }, [events, currentMonth]);

  const upcomingEvents = useMemo(() => {
    const today = startOfDay(new Date());

    return events
      .filter(
        (event) =>
          startOfDay(parseDate(event.date)).getTime() >=
          today.getTime()
      )
      .slice(0, 6);
  }, [events]);

  function previousMonth() {
    setCurrentMonth(
      (current) =>
        new Date(
          current.getFullYear(),
          current.getMonth() - 1,
          1
        )
    );
  }

  function nextMonth() {
    setCurrentMonth(
      (current) =>
        new Date(
          current.getFullYear(),
          current.getMonth() + 1,
          1
        )
    );
  }

  function goToToday() {
    const today = new Date();

    setCurrentMonth(
      new Date(today.getFullYear(), today.getMonth(), 1)
    );

    setSelectedDate(formatDateKey(today));
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#07111f] text-white">
        Cargando calendario financiero...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-8 text-white">
      <section className="mx-auto max-w-7xl">
        <Badge>Calendario automático</Badge>

        <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="text-4xl font-black">
              Calendario financiero
            </h1>

            <p className="mt-2 text-slate-400">
              Movimientos, deudas, metas y presupuestos
              organizados automáticamente.
            </p>
          </div>

          <button
            type="button"
            onClick={goToToday}
            className="rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-300"
          >
            Ir a hoy
          </button>
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-[1.45fr_0.75fr]">
          <AppCard>
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={previousMonth}
                className="rounded-xl bg-white/10 p-2 text-slate-300"
              >
                <ArrowLeft size={18} />
              </button>

              <div className="text-center">
                <p className="text-sm text-slate-400">
                  Mes seleccionado
                </p>

                <h2 className="text-2xl font-black capitalize">
                  {monthFormatter.format(currentMonth)}
                </h2>
              </div>

              <button
                type="button"
                onClick={nextMonth}
                className="rounded-xl bg-white/10 p-2 text-slate-300"
              >
                <ArrowRight size={18} />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-7 gap-2">
              {weekDays.map((day) => (
                <div
                  key={day}
                  className="py-2 text-center text-xs font-bold text-slate-500"
                >
                  {day}
                </div>
              ))}

              {calendarDays.map((day) => {
                const key = formatDateKey(day.date);

                const dayEvents = events.filter(
                  (event) => event.date === key
                );

                const selected = key === selectedDate;
                const today =
                  key === formatDateKey(new Date());

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedDate(key)}
                    className={`min-h-24 rounded-2xl border p-2 text-left transition ${
                      selected
                        ? "border-emerald-400/40 bg-emerald-500/15"
                        : day.isCurrentMonth
                          ? "border-white/10 bg-slate-950/60 hover:border-white/20"
                          : "border-transparent bg-slate-950/20 text-slate-600"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold ${
                          today
                            ? "bg-emerald-500 text-slate-950"
                            : ""
                        }`}
                      >
                        {day.date.getDate()}
                      </span>

                      {dayEvents.length > 0 ? (
                        <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-slate-300">
                          {dayEvents.length}
                        </span>
                      ) : null}
                    </div>

                    <div className="mt-2 flex flex-wrap gap-1">
                      {dayEvents.slice(0, 3).map((event) => (
                        <span
                          key={event.id}
                          className={`h-2 w-2 rounded-full ${eventDotClass(
                            event.type
                          )}`}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </AppCard>

          <div className="space-y-6">
            <AppCard>
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-emerald-500/15 p-3 text-emerald-300">
                  <CalendarDays size={20} />
                </div>

                <div>
                  <p className="text-sm text-slate-400">
                    Día seleccionado
                  </p>

                  <h3 className="font-black capitalize">
                    {fullDateFormatter.format(
                      parseDate(selectedDate)
                    )}
                  </h3>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {selectedEvents.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-white/10 p-5 text-center text-sm text-slate-500">
                    No hay eventos financieros para este día.
                  </p>
                ) : (
                  selectedEvents.map((event) => (
                    <EventRow
                      key={event.id}
                      event={event}
                    />
                  ))
                )}
              </div>
            </AppCard>

            <AppCard>
              <p className="text-sm text-slate-400">
                Resumen del mes
              </p>

              <h3 className="mt-1 text-xl font-black">
                {monthEvents.length} eventos
              </h3>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <MiniSummary
                  label="Ingresos"
                  value={monthEvents.filter(
                    (event) => event.type === "income"
                  ).length}
                />

                <MiniSummary
                  label="Gastos"
                  value={monthEvents.filter(
                    (event) => event.type === "expense"
                  ).length}
                />

                <MiniSummary
                  label="Deudas"
                  value={monthEvents.filter(
                    (event) => event.type === "debt"
                  ).length}
                />

                <MiniSummary
                  label="Metas"
                  value={monthEvents.filter(
                    (event) => event.type === "goal"
                  ).length}
                />
              </div>
            </AppCard>
          </div>
        </div>

        <AppCard className="mt-6">
          <div>
            <p className="text-sm text-slate-400">
              Próximos compromisos
            </p>

            <h3 className="mt-1 text-xl font-black">
              Lo que viene
            </h3>
          </div>

          <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {upcomingEvents.length === 0 ? (
              <p className="text-sm text-slate-500">
                No hay eventos próximos.
              </p>
            ) : (
              upcomingEvents.map((event) => (
                <EventRow
                  key={event.id}
                  event={event}
                />
              ))
            )}
          </div>
        </AppCard>
      </section>
    </main>
  );
}

function EventRow({
  event,
}: {
  event: FinancialEvent;
}) {
  const Icon = eventIcon(event.type);

  return (
    <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-slate-950/60 p-4">
      <div
        className={`rounded-xl p-2 ${eventIconClass(
          event.type
        )}`}
      >
        <Icon size={17} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="font-semibold text-white">
          {event.title}
        </p>

        <p className="mt-1 text-xs text-slate-500">
          {shortDateFormatter.format(parseDate(event.date))}
        </p>

        <p className="mt-1 text-sm text-slate-400">
          {event.description}
        </p>

        <p className="mt-2 text-sm font-black text-slate-200">
          {currencyFormatter.format(event.amount)}
        </p>
      </div>
    </div>
  );
}

function MiniSummary({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl bg-white/5 p-4">
      <p className="text-xs text-slate-500">
        {label}
      </p>

      <p className="mt-1 text-2xl font-black">
        {value}
      </p>
    </div>
  );
}

function buildCalendarDays(month: Date) {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();

  const firstDay = new Date(year, monthIndex, 1);
  const mondayIndex = (firstDay.getDay() + 6) % 7;

  const start = new Date(
    year,
    monthIndex,
    1 - mondayIndex
  );

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start);

    date.setDate(start.getDate() + index);

    return {
      date,
      isCurrentMonth: date.getMonth() === monthIndex,
    };
  });
}

function formatDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(
    2,
    "0"
  );
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function normalizeBudgetMonth(month: string) {
  if (/^\d{4}-\d{2}$/.test(month)) {
    return `${month}-01`;
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(month)) {
    return month;
  }

  return null;
}

function parseDate(value: string) {
  return new Date(`${value}T00:00:00`);
}

function startOfDay(date: Date) {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );
}

function eventIcon(type: FinancialEventType) {
  const icons = {
    debt: ReceiptText,
    goal: Target,
    budget: PiggyBank,
    income: CircleDollarSign,
    expense: WalletCards,
  };

  return icons[type] ?? Flag;
}

function eventIconClass(type: FinancialEventType) {
  const classes = {
    debt: "bg-red-500/15 text-red-300",
    goal: "bg-violet-500/15 text-violet-300",
    budget: "bg-amber-500/15 text-amber-300",
    income: "bg-emerald-500/15 text-emerald-300",
    expense: "bg-sky-500/15 text-sky-300",
  };

  return classes[type];
}

function eventDotClass(type: FinancialEventType) {
  const classes = {
    debt: "bg-red-400",
    goal: "bg-violet-400",
    budget: "bg-amber-400",
    income: "bg-emerald-400",
    expense: "bg-sky-400",
  };

  return classes[type];
}