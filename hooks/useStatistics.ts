"use client";

import { useMemo } from "react";
import { useData } from "@/hooks/useData";

export function useStatistics() {
  const {
    movements,
    debts,
    goals,
    projects,
    budgets,
  } = useData();

  return useMemo(() => {
    const income = movements
      .filter((movement) => movement.type === "income")
      .reduce((total, movement) => total + movement.amount, 0);

    const expenses = movements
      .filter((movement) => movement.type === "expense")
      .reduce((total, movement) => total + movement.amount, 0);

    const balance = income - expenses;

    const debtsToPay = debts
      .filter(
        (debt) =>
          debt.kind === "i_owe" &&
          debt.status === "pending"
      )
      .reduce(
        (total, debt) =>
          total + Math.max(debt.amount - debt.paidAmount, 0),
        0
      );

    const debtsToReceive = debts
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

    const goalsTarget = goals.reduce(
      (total, goal) => total + goal.targetAmount,
      0
    );

    const goalsSaved = goals.reduce(
      (total, goal) => total + goal.currentAmount,
      0
    );

    const goalsProgress =
      goalsTarget > 0
        ? Math.min(
            100,
            Math.round((goalsSaved / goalsTarget) * 100)
          )
        : 0;

    const budgetsTotal = budgets.reduce(
      (total, budget) => total + budget.amount,
      0
    );

    const budgetsSpent = budgets.reduce(
      (total, budget) => total + budget.spent,
      0
    );

    const projectsIncome = projects.reduce(
      (total, project) => total + project.income,
      0
    );

    const projectsExpenses = projects.reduce(
      (total, project) => total + project.expenses,
      0
    );

    const projectsProfit =
      projectsIncome - projectsExpenses;

    const savingsRate =
      income > 0
        ? Math.round(((income - expenses) / income) * 100)
        : 0;

    const debtRatio =
      income > 0
        ? Math.round((debtsToPay / income) * 100)
        : debtsToPay > 0
          ? 100
          : 0;

    let score = 500;

    if (income > expenses) score += 100;
    if (savingsRate >= 10) score += 60;
    if (savingsRate >= 20) score += 60;
    if (debtRatio <= 30) score += 80;
    if (debtRatio <= 10) score += 60;
    if (goalsProgress >= 25) score += 40;
    if (goalsProgress >= 75) score += 50;

    score = Math.max(0, Math.min(1000, score));

    return {
      balance,
      income,
      expenses,
      savings: Math.max(balance, 0),
      savingsRate,

      debtsToPay,
      debtsToReceive,
      debtRatio,

      goalsTarget,
      goalsSaved,
      goalsProgress,

      budgetsTotal,
      budgetsSpent,

      projectsIncome,
      projectsExpenses,
      projectsProfit,

      score,
    };
  }, [movements, debts, goals, projects, budgets]);
}