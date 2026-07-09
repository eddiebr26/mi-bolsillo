"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";

import { AppCard } from "@/components/ui/AppCard";
import { Badge } from "@/components/ui/Badge";

const data = [
  { month: "Ene", ingresos: 28000, gastos: 18000 },
  { month: "Feb", ingresos: 32000, gastos: 22000 },
  { month: "Mar", ingresos: 35000, gastos: 25000 },
  { month: "Abr", ingresos: 40000, gastos: 27000 },
  { month: "May", ingresos: 45000, gastos: 30000 },
];

export function FinanceChart() {
  return (
    <AppCard>
      <Badge>Resumen mensual</Badge>

      <h3 className="mt-3 text-xl font-bold text-white">
        Ingresos vs Gastos
      </h3>

      <div className="mt-6 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="month" stroke="#94a3b8" />
            <Tooltip />

            <Area
              type="monotone"
              dataKey="ingresos"
              stroke="#10B981"
              fill="#10B98155"
            />

            <Area
              type="monotone"
              dataKey="gastos"
              stroke="#ef4444"
              fill="#ef444455"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </AppCard>
  );
}