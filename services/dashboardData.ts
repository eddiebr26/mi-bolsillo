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
): Promise<Movement> {
  return createMovement(ownerId, movement);
}

export async function saveDebt(
  ownerId: string,
  debt: Debt
): Promise<Debt> {
  return createDebt(ownerId, debt);
}

export async function saveProject(
  ownerId: string,
  project: Project
): Promise<Project> {
  return createProject(ownerId, project);
}

export async function saveGoal(
  ownerId: string,
  goal: Goal
): Promise<Goal> {
  return createGoal(ownerId, goal);
}

export async function saveSpace(
  ownerId: string,
  space: Space
): Promise<Space> {
  return createSpace(ownerId, space);
}