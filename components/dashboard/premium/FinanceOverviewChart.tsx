"use client";

import { useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { AppCard } from "@/components/ui/AppCard";
import type { Movement } from "@/types/movement";

type FinanceOverviewChartProps = {
  movements: Movement[];
};

type MonthlyData = {
  month: string;
  income: number;
  expenses: number;
};

const monthFormatter = new Intl.DateTimeFormat("es-DO", {
  month: "short",
});

const currencyFormatter = new Intl.NumberFormat("es-DO", {
  style: "currency",
  currency: "DOP",
  maximumFractionDigits: 0,
});

export function FinanceOverviewChart({
  movements,
}: FinanceOverviewChartProps) {
  const data = useMemo<MonthlyData[]>(() => {
    const today = new Date();

    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(
        today.getFullYear(),
        today.getMonth() - (5 - index),
        1
      );

      return {
        key: `${date.getFullYear()}-${String(
          date.getMonth() + 1
        ).padStart(2, "0")}`,
        month: monthFormatter.format(date),
        income: 0,
        expenses: 0,
      };
    });

    movements.forEach((movement) => {
      const date = new Date(`${movement.date}T00:00:00`);

      if (Number.isNaN(date.getTime())) return;

      const key = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;

      const month = months.find((item) => item.key === key);

      if (!month) return;

      if (movement.type === "income") {
        month.income += movement.amount;
      } else {
        month.expenses += movement.amount;
      }
    });

    return months.map(({ key: _key, ...month }) => month);
  }, [movements]);

  return (
    <AppCard>
      <div>
        <p className="text-sm text-slate-400">
          Flujo de efectivo
        </p>

        <h3 className="mt-1 text-xl font-bold text-white">
          Ingresos vs. gastos
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Comportamiento de los últimos seis meses.
        </p>
      </div>

      <div className="mt-6 h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient
                id="incomeGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="5%"
                  stopColor="#34d399"
                  stopOpacity={0.35}
                />
                <stop
                  offset="95%"
                  stopColor="#34d399"
                  stopOpacity={0}
                />
              </linearGradient>

              <linearGradient
                id="expenseGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="5%"
                  stopColor="#f87171"
                  stopOpacity={0.3}
                />
                <stop
                  offset="95%"
                  stopColor="#f87171"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(148,163,184,0.12)"
              vertical={false}
            />

            <XAxis
              dataKey="month"
              stroke="#64748b"
              tickLine={false}
              axisLine={false}
            />

            <YAxis
              stroke="#64748b"
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) =>
                `RD$${Number(value / 1000).toFixed(0)}k`
              }
            />

            <Tooltip
              contentStyle={{
                background: "#020617",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "16px",
              }}
              formatter={(value) =>
                currencyFormatter.format(Number(value))
              }
            />

            <Area
              type="monotone"
              dataKey="income"
              name="Ingresos"
              stroke="#34d399"
              strokeWidth={3}
              fill="url(#incomeGradient)"
            />

            <Area
              type="monotone"
              dataKey="expenses"
              name="Gastos"
              stroke="#f87171"
              strokeWidth={3}
              fill="url(#expenseGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </AppCard>
  );
}