import { listBudgets } from "@/services/budgets";
import { listDebts } from "@/services/debts";
import { listGoals } from "@/services/goals";
import { listMovements } from "@/services/movements";
import { listProjects } from "@/services/projects";
import { listSpaces } from "@/services/spaces";

import type { Budget } from "@/types/budget";
import type { Debt } from "@/types/debt";
import type { Goal } from "@/types/goal";
import type { Movement } from "@/types/movement";
import type { Project } from "@/types/project";
import type { Space } from "@/types/space";

export type AssistantToolName =
  | "get_financial_summary"
  | "get_movements"
  | "search_movements"
  | "get_debts"
  | "get_goals"
  | "get_budgets"
  | "get_projects"
  | "get_spaces";

export type MovementSearchFilters = {
  type?: "income" | "expense";
  category?: string;
  title?: string;
  dateFrom?: string;
  dateTo?: string;
  minimumAmount?: number;
  maximumAmount?: number;
};

export type FinancialSummary = {
  income: number;
  expenses: number;
  balance: number;
  debtsToPay: number;
  debtsToReceive: number;
  budgetsTotal: number;
  budgetsSpent: number;
  goalsTarget: number;
  goalsSaved: number;
  projectsIncome: number;
  projectsExpenses: number;
  projectsProfit: number;
  movementCount: number;
  debtCount: number;
  goalCount: number;
  budgetCount: number;
  projectCount: number;
};

export type AssistantToolResultMap = {
  get_financial_summary: FinancialSummary;
  get_movements: Movement[];
  search_movements: Movement[];
  get_debts: Debt[];
  get_goals: Goal[];
  get_budgets: Budget[];
  get_projects: Project[];
  get_spaces: Space[];
};

function normalizeText(value: string): string {
  return value.trim().toLocaleLowerCase("es");
}

function parseDate(value: string): number | null {
  const date = new Date(`${value}T00:00:00`);
  const timestamp = date.getTime();

  return Number.isNaN(timestamp) ? null : timestamp;
}

function sortMovements(movements: Movement[]): Movement[] {
  return [...movements].sort((first, second) => {
    const firstDate = parseDate(first.date) ?? 0;
    const secondDate = parseDate(second.date) ?? 0;

    return secondDate - firstDate;
  });
}

export async function getAssistantMovements(
  ownerId: string
): Promise<Movement[]> {
  const movements = await listMovements(ownerId);

  return sortMovements(movements);
}

export async function searchAssistantMovements(
  ownerId: string,
  filters: MovementSearchFilters
): Promise<Movement[]> {
  const movements = await getAssistantMovements(ownerId);

  const normalizedCategory = filters.category
    ? normalizeText(filters.category)
    : null;

  const normalizedTitle = filters.title
    ? normalizeText(filters.title)
    : null;

  const dateFrom = filters.dateFrom
    ? parseDate(filters.dateFrom)
    : null;

  const dateTo = filters.dateTo
    ? parseDate(filters.dateTo)
    : null;

  return movements.filter((movement) => {
    if (
      filters.type &&
      movement.type !== filters.type
    ) {
      return false;
    }

    if (
      normalizedCategory &&
      !normalizeText(movement.category).includes(
        normalizedCategory
      )
    ) {
      return false;
    }

    if (
      normalizedTitle &&
      !normalizeText(movement.title).includes(
        normalizedTitle
      )
    ) {
      return false;
    }

    const movementDate = parseDate(movement.date);

    if (
      dateFrom !== null &&
      (movementDate === null || movementDate < dateFrom)
    ) {
      return false;
    }

    if (
      dateTo !== null &&
      (movementDate === null || movementDate > dateTo)
    ) {
      return false;
    }

    if (
      typeof filters.minimumAmount === "number" &&
      movement.amount < filters.minimumAmount
    ) {
      return false;
    }

    if (
      typeof filters.maximumAmount === "number" &&
      movement.amount > filters.maximumAmount
    ) {
      return false;
    }

    return true;
  });
}

export async function getAssistantDebts(
  ownerId: string
): Promise<Debt[]> {
  return listDebts(ownerId);
}

export async function getAssistantGoals(
  ownerId: string
): Promise<Goal[]> {
  return listGoals(ownerId);
}

export async function getAssistantBudgets(
  ownerId: string
): Promise<Budget[]> {
  return listBudgets(ownerId);
}

export async function getAssistantProjects(
  ownerId: string
): Promise<Project[]> {
  return listProjects(ownerId);
}

export async function getAssistantSpaces(
  ownerId: string
): Promise<Space[]> {
  return listSpaces(ownerId);
}

export async function getAssistantFinancialSummary(
  ownerId: string
): Promise<FinancialSummary> {
  const [
    movements,
    debts,
    goals,
    budgets,
    projects,
  ] = await Promise.all([
    getAssistantMovements(ownerId),
    getAssistantDebts(ownerId),
    getAssistantGoals(ownerId),
    getAssistantBudgets(ownerId),
    getAssistantProjects(ownerId),
  ]);

  const income = movements
    .filter((movement) => movement.type === "income")
    .reduce(
      (total, movement) => total + movement.amount,
      0
    );

  const expenses = movements
    .filter((movement) => movement.type === "expense")
    .reduce(
      (total, movement) => total + movement.amount,
      0
    );

  const debtsToPay = debts
    .filter(
      (debt) =>
        debt.kind === "i_owe" &&
        debt.status === "pending"
    )
    .reduce(
      (total, debt) =>
        total +
        Math.max(debt.amount - debt.paidAmount, 0),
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
        total +
        Math.max(debt.amount - debt.paidAmount, 0),
      0
    );

  const budgetsTotal = budgets.reduce(
    (total, budget) => total + budget.amount,
    0
  );

  const budgetsSpent = budgets.reduce(
    (total, budget) => total + budget.spent,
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

  const projectsIncome = projects.reduce(
    (total, project) => total + project.income,
    0
  );

  const projectsExpenses = projects.reduce(
    (total, project) => total + project.expenses,
    0
  );

  return {
    income,
    expenses,
    balance: income - expenses,
    debtsToPay,
    debtsToReceive,
    budgetsTotal,
    budgetsSpent,
    goalsTarget,
    goalsSaved,
    projectsIncome,
    projectsExpenses,
    projectsProfit:
      projectsIncome - projectsExpenses,
    movementCount: movements.length,
    debtCount: debts.length,
    goalCount: goals.length,
    budgetCount: budgets.length,
    projectCount: projects.length,
  };
}

export async function executeAssistantTool<
  TName extends AssistantToolName,
>(
  ownerId: string,
  toolName: TName,
  input?: MovementSearchFilters
): Promise<AssistantToolResultMap[TName]> {
  switch (toolName) {
    case "get_financial_summary":
      return (await getAssistantFinancialSummary(
        ownerId
      )) as AssistantToolResultMap[TName];

    case "get_movements":
      return (await getAssistantMovements(
        ownerId
      )) as AssistantToolResultMap[TName];

    case "search_movements":
      return (await searchAssistantMovements(
        ownerId,
        input ?? {}
      )) as AssistantToolResultMap[TName];

    case "get_debts":
      return (await getAssistantDebts(
        ownerId
      )) as AssistantToolResultMap[TName];

    case "get_goals":
      return (await getAssistantGoals(
        ownerId
      )) as AssistantToolResultMap[TName];

    case "get_budgets":
      return (await getAssistantBudgets(
        ownerId
      )) as AssistantToolResultMap[TName];

    case "get_projects":
      return (await getAssistantProjects(
        ownerId
      )) as AssistantToolResultMap[TName];

    case "get_spaces":
      return (await getAssistantSpaces(
        ownerId
      )) as AssistantToolResultMap[TName];

    default:
      throw new Error(
        `Herramienta no reconocida: ${String(toolName)}`
      );
  }
}