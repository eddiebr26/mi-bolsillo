"use client";

import { createContext } from "react";

import type { Movement } from "@/types/movement";
import type { Debt } from "@/types/debt";
import type { Goal } from "@/types/goal";
import type { Project } from "@/types/project";
import type { Space } from "@/types/space";
import type { Budget } from "@/types/budget";

export interface DataContextValue {
  loading: boolean;

  movements: Movement[];
  debts: Debt[];
  goals: Goal[];
  projects: Project[];
  spaces: Space[];
  budgets: Budget[];

  refresh: () => Promise<void>;
}

export const DataContext = createContext<DataContextValue | null>(null);