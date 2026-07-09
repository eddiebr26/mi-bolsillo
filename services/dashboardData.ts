import { createDebt, listDebts } from "@/services/debts";
import { createGoal, listGoals } from "@/services/goals";
import { createMovement, listMovements } from "@/services/movements";
import { createProject, listProjects } from "@/services/projects";
import { createSpace, listSpaces } from "@/services/spaces";
import type { Debt } from "@/types/debt";
import type { Goal } from "@/types/goal";
import type { Movement } from "@/types/movement";
import type { Project } from "@/types/project";
import type { Space } from "@/types/space";

export async function loadDashboardData(ownerId: string) {
  const [spaces, movements, debts, projects, goals] = await Promise.all([
    listSpaces(ownerId),
    listMovements(),
    listDebts(ownerId),
    listProjects(ownerId),
    listGoals(ownerId),
  ]);

  return {
    spaces: spaces as Space[],
    movements: movements as Movement[],
    debts: debts as Debt[],
    projects: projects as Project[],
    goals: goals as Goal[],
  };
}

export async function saveMovement(ownerId: string, movement: Movement) {
  const payload = {
    ...movement,
    ownerId,
    createdAt: movement.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return createMovement(ownerId, payload as never);
}

export async function saveDebt(ownerId: string, debt: Debt) {
  const payload = {
    ...debt,
    ownerId,
    createdAt: debt.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return createDebt(payload as never);
}

export async function saveProject(ownerId: string, project: Project) {
  const payload = {
    ...project,
    ownerId,
    createdAt: project.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return createProject(payload as never);
}

export async function saveGoal(ownerId: string, goal: Goal) {
  const payload = {
    ...goal,
    ownerId,
    createdAt: goal.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return createGoal(payload as never);
}

export async function saveSpace(ownerId: string, space: Space) {
  const payload = {
    ...space,
    ownerId,
    createdAt: space.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return createSpace(ownerId, payload as never);
}
