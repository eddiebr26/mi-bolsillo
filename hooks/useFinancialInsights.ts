"use client";

import { useMemo } from "react";

import { useData } from "@/hooks/useData";
import { useStatistics } from "@/hooks/useStatistics";

export type FinancialInsight = {
  id: string;
  title: string;
  description: string;
  severity: "success" | "info" | "warning" | "danger";
};

export function useFinancialInsights() {
  const {
    debts,
    goals,
    budgets,
  } = useData();

  const stats = useStatistics();

  return useMemo(() => {
    const insights: FinancialInsight[] = [];

    if (stats.income === 0 && stats.expenses === 0) {
      insights.push({
        id: "welcome",
        title: "Bienvenido",
        description:
          "Empieza registrando ingresos y gastos para recibir recomendaciones.",
        severity: "info",
      });

      return insights;
    }

    if (stats.expenses > stats.income) {
      insights.push({
        id: "expenses",
        title: "Tus gastos son mayores que tus ingresos",
        description:
          "Reduce gastos antes de aumentar nuevas deudas.",
        severity: "danger",
      });
    }

    if (stats.savingsRate >= 20) {
      insights.push({
        id: "saving",
        title: "Excelente capacidad de ahorro",
        description: `Actualmente ahorras ${stats.savingsRate}% de tus ingresos.`,
        severity: "success",
      });
    }

    if (stats.debtsToPay > 0) {
      insights.push({
        id: "debts",
        title: "Deudas pendientes",
        description: `Aún debes RD$${stats.debtsToPay.toLocaleString("es-DO")}.`,
        severity: "warning",
      });
    }

    budgets.forEach((budget) => {
      if (budget.amount <= 0) return;

      const usage = (budget.spent / budget.amount) * 100;

      if (usage >= 100) {
        insights.push({
          id: `budget-${budget.id}`,
          title: `${budget.name} excedido`,
          description:
            "Este presupuesto ya fue sobrepasado.",
          severity: "danger",
        });
      } else if (usage >= 80) {
        insights.push({
          id: `budget-${budget.id}`,
          title: `${budget.name} casi lleno`,
          description:
            "Queda menos del 20% disponible.",
          severity: "warning",
        });
      }
    });

    goals.forEach((goal) => {
      const progress =
        goal.targetAmount > 0
          ? (goal.currentAmount / goal.targetAmount) * 100
          : 0;

      if (progress >= 90) {
        insights.push({
          id: `goal-${goal.id}`,
          title: `${goal.name} casi completada`,
          description:
            "Solo falta un pequeño esfuerzo para lograrla.",
          severity: "success",
        });
      }
    });

    if (
      insights.length === 0 &&
      debts.length === 0
    ) {
      insights.push({
        id: "healthy",
        title: "Buen estado financiero",
        description:
          "No se detectaron alertas importantes.",
        severity: "success",
      });
    }

    return insights;
  }, [stats, debts, goals, budgets]);
}