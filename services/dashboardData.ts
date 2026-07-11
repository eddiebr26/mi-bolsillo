import { createDebt, listDebts } from "./debts";
import { createGoal, listGoals } from "./goals";
import { createMovement, listMovements } from "./movements";
import { createProject, listProjects } from "./projects";
import { createSpace, listSpaces } from "./spaces";

import type { Debt } from "@/types/debt";
import type { Goal } from "@/types/goal";
import type { Movement } from "@/types/movement";
import type { Project } from "@/types/project";
import type { Space } from "@/types/space";

export async function loadDashboardData(ownerId: string) {
  const [spaces, movements, debts, projects, goals] = await Promise.all([
    listSpaces(ownerId),
    listMovements(ownerId),
    listDebts(ownerId),
    listProjects(ownerId),
    listGoals(ownerId),
  ]);

  return {
    spaces,
    movements,
    debts,
    projects,
    goals,
  };
}

export async function saveMovement(
  ownerId: string,
  movement: Movement
) {
  return createMovement(ownerId, movement);
}

export async function saveDebt(
  _ownerId: string,
  debt: Debt
) {
  return createDebt(debt as never);
}

export async function saveProject(
  _ownerId: string,
  project: Project
) {
  return createProject(project as never);
}

export async function saveGoal(
  _ownerId: string,
  goal: Goal
) {
  return createGoal(goal as never);
}

export async function saveSpace(
  ownerId: string,
  space: Space
) {
  return createSpace(ownerId, space);
}