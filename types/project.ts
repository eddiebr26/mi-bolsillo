export type ProjectStatus = "active" | "paused" | "completed";

export interface Project {
  id: string;
  createdAt: string;
  updatedAt: string;
  ownerId: string;
  spaceId: string;
  name: string;
  description: string;
  budget: number;
  income: number;
  expenses: number;
  status: ProjectStatus;
}
