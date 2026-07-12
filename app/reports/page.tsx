"use client";

import { useMemo, useState } from "react";
import {
  BarChart3,
  Download,
  TrendingDown,
  TrendingUp,
  WalletCards,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { AppCard } from "@/components/ui/AppCard";
import { Badge } from "@/components/ui/Badge";
import { useData } from "@/hooks/useData";
import { useStatistics } from "@/hooks/useStatistics";

type PeriodFilter = "30" | "90" | "180" | "365";

const currencyFormatter = new Intl.NumberFormat("es-DO", {
  style: "currency",
  currency: "DOP",
  maximumFractionDigits: 0,
});

const monthFormatter = new Intl.DateTimeFormat("es-DO", {
  month: "short",
  year: "2-digit",
});

const pieColors = [
  "#34d399",
  "#38bdf8",
  "#a78bfa",
  "#fbbf24",
  "#fb7185",
  "#2dd4bf",
  "#f97316",
  "#818cf8",
];

export default function ReportsPage() {
  const { loading, movements, debts, goals, projects, budgets } =
    useData();

  const stats = useStatistics();

  const [period, setPeriod] = useState<PeriodFilter>("180");

  const filteredMovements = useMemo(() => {
    const cutoff = new Date();

    cutoff.setDate(cutoff.getDate() - Number(period));

    return movements.filter((movement) => {
      const movementDate = new Date(`${movement.date}T00:00:00`);

      return movementDate >= cutoff;
    });
  }, [movements, period]);

  const monthlyData = useMemo(() => {
    const months = new Map<
      string,
      {
        label: string;
        income: number;
        expenses: number;
      }
    >();

    filteredMovements.forEach((movement) => {
      const date = new Date(`${movement.date}T00:00:00`);

      if (Number.isNaN(date.getTime())) return;

      const key = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;

      const current = months.get(key) ?? {
        label: monthFormatter.format(date),
        income: 0,
        expenses: 0,
      };

      if (movement.type === "income") {
        current.income += movement.amount;
      } else {
        current.expenses += movement.amount;
      }

      months.set(key, current);
    });

    return Array.from(months.entries())
      .sort(([first], [second]) => first.localeCompare(second))
      .map(([, value]) => value);
  }, [filteredMovements]);

  const categoryData = useMemo(() => {
    const categories = new Map<string, number>();

    filteredMovements
      .filter((movement) => movement.type === "expense")
      .forEach((movement) => {
        const category = movement.category || "Sin categoría";

        categories.set(
          category,
          (categories.get(category) ?? 0) + movement.amount
        );
      });

    return Array.from(categories.entries())
      .map(([name, value]) => ({
        name,
        value,
      }))
      .sort((a, b) => b.value - a.value);
  }, [filteredMovements]);

  const periodTotals = useMemo(() => {
    const income = filteredMovements
      .filter((movement) => movement.type === "income")
      .reduce((total, movement) => total + movement.amount, 0);

    const expenses = filteredMovements
      .filter((movement) => movement.type === "expense")
      .reduce((total, movement) => total + movement.amount, 0);

    return {
      income,
      expenses,
      balance: income - expenses,
      savingsRate:
        income > 0
          ? Math.round(((income - expenses) / income) * 100)
          : 0,
    };
  }, [filteredMovements]);

  const highestExpenseCategory = categoryData[0];

  const pendingDebtTotal = debts
    .filter(
      (debt) =>
        debt.kind === "i_owe" && debt.status === "pending"
    )
    .reduce(
      (total, debt) =>
        total + Math.max(debt.amount - debt.paidAmount, 0),
      0
    );

  const goalsProgress =
    goals.length > 0
      ? Math.round(
          goals.reduce((total, goal) => {
            const progress =
              goal.targetAmount > 0
                ? Math.min(
                    100,
                    (goal.currentAmount / goal.targetAmount) * 100
                  )
                : 0;

            return total + progress;
          }, 0) / goals.length
        )
      : 0;

  const projectsProfit = projects.reduce(
    (total, project) =>
      total + project.income - project.expenses,
    0
  );

  const budgetUsage =
    stats.budgetsTotal > 0
      ? Math.round(
          (stats.budgetsSpent / stats.budgetsTotal) * 100
        )
      : 0;

  function exportCsv() {
    const rows = [
      ["Fecha", "Título", "Categoría", "Tipo", "Monto"],
      ...filteredMovements.map((movement) => [
        movement.date,
        movement.title,
        movement.category,
        movement.type === "income" ? "Ingreso" : "Gasto",
        movement.amount.toString(),
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((cell) => `"${String(cell).replaceAll('"', '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `mi-bolsillo-reporte-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    link.click();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#07111f] text-white">
        Generando reportes...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-8 text-white">
      <section className="mx-auto max-w-7xl">
        <Badge>Reportes automáticos</Badge>

        <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="text-4xl font-black">
              Reportes financieros
            </h1>

            <p className="mt-2 text-slate-400">
              Analiza ingresos, gastos, presupuestos, metas y
              proyectos.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <select
              value={period}
              onChange={(event) =>
                setPeriod(event.target.value as PeriodFilter)
              }
              className="rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none"
            >
              <option value="30">Últimos 30 días</option>
              <option value="90">Últimos 90 días</option>
              <option value="180">Últimos 6 meses</option>
              <option value="365">Último año</option>
            </select>

            <button
              type="button"
              onClick={exportCsv}
              className="flex items-center gap-2 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-300"
            >
              <Download size={17} />
              Exportar CSV
            </button>
          </div>
        </div>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Ingresos"
            value={periodTotals.income}
            icon={TrendingUp}
            tone="emerald"
          />

          <SummaryCard
            title="Gastos"
            value={periodTotals.expenses}
            icon={TrendingDown}
            tone="red"
          />

          <SummaryCard
            title="Balance"
            value={periodTotals.balance}
            icon={WalletCards}
            tone="sky"
          />

          <SummaryCard
            title="Tasa de ahorro"
            value={periodTotals.savingsRate}
            icon={BarChart3}
            tone="violet"
            isPercentage
          />
        </section>

        <section className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
          <AppCard>
            <p className="text-sm text-slate-400">
              Evolución financiera
            </p>

            <h2 className="mt-1 text-xl font-black">
              Ingresos vs. gastos
            </h2>

            <div className="mt-6 h-80">
              {monthlyData.length === 0 ? (
                <EmptyState text="No hay suficientes movimientos en este período." />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(148,163,184,0.12)"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="label"
                      tickLine={false}
                      axisLine={false}
                      stroke="#64748b"
                    />

                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      stroke="#64748b"
                      tickFormatter={(value) =>
                        `RD$${Math.round(Number(value) / 1000)}k`
                      }
                    />

                    <Tooltip
                      formatter={(value) =>
                        currencyFormatter.format(Number(value))
                      }
                      contentStyle={{
                        background: "#020617",
                        border:
                          "1px solid rgba(255,255,255,0.1)",
                        borderRadius: "16px",
                      }}
                    />

                    <Legend />

                    <Bar
                      dataKey="income"
                      name="Ingresos"
                      fill="#34d399"
                      radius={[8, 8, 0, 0]}
                    />

                    <Bar
                      dataKey="expenses"
                      name="Gastos"
                      fill="#f87171"
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </AppCard>

          <AppCard>
            <p className="text-sm text-slate-400">
              Distribución
            </p>

            <h2 className="mt-1 text-xl font-black">
              Gastos por categoría
            </h2>

            <div className="mt-6 h-72">
              {categoryData.length === 0 ? (
                <EmptyState text="No hay gastos para mostrar." />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={95}
                      paddingAngle={3}
                    >
                      {categoryData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={
                            pieColors[index % pieColors.length]
                          }
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      formatter={(value) =>
                        currencyFormatter.format(Number(value))
                      }
                      contentStyle={{
                        background: "#020617",
                        border:
                          "1px solid rgba(255,255,255,0.1)",
                        borderRadius: "16px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            {highestExpenseCategory ? (
              <div className="mt-4 rounded-2xl bg-white/5 p-4">
                <p className="text-xs text-slate-500">
                  Mayor gasto
                </p>

                <p className="mt-1 font-bold">
                  {highestExpenseCategory.name}
                </p>

                <p className="text-sm text-red-300">
                  {currencyFormatter.format(
                    highestExpenseCategory.value
                  )}
                </p>
              </div>
            ) : null}
          </AppCard>
        </section>

        <section className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <ProgressCard
            title="Uso de presupuestos"
            value={budgetUsage}
            detail={`${currencyFormatter.format(
              stats.budgetsSpent
            )} gastados`}
          />

          <ProgressCard
            title="Progreso de metas"
            value={goalsProgress}
            detail={`${goals.length} metas registradas`}
          />

          <MetricCard
            title="Deuda pendiente"
            value={currencyFormatter.format(pendingDebtTotal)}
            description={`${debts.length} registros de deuda`}
          />

          <MetricCard
            title="Ganancia de proyectos"
            value={currencyFormatter.format(projectsProfit)}
            description={`${projects.length} proyectos registrados`}
          />
        </section>

        <AppCard className="mt-6">
          <p className="text-sm text-slate-400">
            Resumen inteligente
          </p>

          <h2 className="mt-1 text-xl font-black">
            Diagnóstico del período
          </h2>

          <div className="mt-5 grid gap-3 md:grid-cols-2">
            <Insight
              text={
                periodTotals.balance >= 0
                  ? `Terminaste el período con un balance positivo de ${currencyFormatter.format(
                      periodTotals.balance
                    )}.`
                  : `Tus gastos superaron tus ingresos por ${currencyFormatter.format(
                      Math.abs(periodTotals.balance)
                    )}.`
              }
            />

            <Insight
              text={
                periodTotals.savingsRate >= 20
                  ? `Tu tasa de ahorro es de ${periodTotals.savingsRate}%, un nivel saludable.`
                  : `Tu tasa de ahorro es de ${periodTotals.savingsRate}%. Intenta acercarte al 20%.`
              }
            />

            <Insight
              text={
                budgetUsage > 100
                  ? "Has superado el total de tus presupuestos registrados."
                  : `Has utilizado aproximadamente ${budgetUsage}% de tus presupuestos.`
              }
            />

            <Insight
              text={
                pendingDebtTotal > 0
                  ? `Mantienes ${currencyFormatter.format(
                      pendingDebtTotal
                    )} pendiente por pagar.`
                  : "No tienes deudas pendientes por pagar."
              }
            />
          </div>
        </AppCard>
      </section>
    </main>
  );
}

function SummaryCard({
  title,
  value,
  icon: Icon,
  tone,
  isPercentage = false,
}: {
  title: string;
  value: number;
  icon: typeof TrendingUp;
  tone: "emerald" | "red" | "sky" | "violet";
  isPercentage?: boolean;
}) {
  const toneClasses = {
    emerald: "bg-emerald-500/15 text-emerald-300",
    red: "bg-red-500/15 text-red-300",
    sky: "bg-sky-500/15 text-sky-300",
    violet: "bg-violet-500/15 text-violet-300",
  };

  return (
    <AppCard>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-400">{title}</p>

          <p className="mt-3 text-3xl font-black text-white">
            {isPercentage
              ? `${value}%`
              : currencyFormatter.format(value)}
          </p>
        </div>

        <div className={`rounded-2xl p-3 ${toneClasses[tone]}`}>
          <Icon size={20} />
        </div>
      </div>
    </AppCard>
  );
}

function ProgressCard({
  title,
  value,
  detail,
}: {
  title: string;
  value: number;
  detail: string;
}) {
  const normalized = Math.max(0, Math.min(100, value));

  return (
    <AppCard>
      <div className="flex items-center justify-between">
        <p className="font-bold">{title}</p>
        <p className="text-sm text-emerald-300">
          {value}%
        </p>
      </div>

      <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full ${
            value > 100 ? "bg-red-500" : "bg-emerald-500"
          }`}
          style={{ width: `${normalized}%` }}
        />
      </div>

      <p className="mt-3 text-sm text-slate-500">
        {detail}
      </p>
    </AppCard>
  );
}

function MetricCard({
  title,
  value,
  description,
}: {
  title: string;
  value: string;
  description: string;
}) {
  return (
    <AppCard>
      <p className="text-sm text-slate-400">{title}</p>
      <p className="mt-3 text-2xl font-black">{value}</p>
      <p className="mt-3 text-sm text-slate-500">
        {description}
      </p>
    </AppCard>
  );
}

function Insight({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4 text-sm leading-6 text-slate-300">
      {text}
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-white/10 p-5 text-center text-sm text-slate-500">
      {text}
    </div>
  );
}