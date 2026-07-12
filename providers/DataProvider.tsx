"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Movement } from "@/types/movement";
import type { Debt } from "@/types/debt";
import type { Goal } from "@/types/goal";
import type { Project } from "@/types/project";
import type { Space } from "@/types/space";
import type { Budget } from "@/types/budget";
import { DataContext } from "@/contexts/DataContext";
import { useAuth } from "@/hooks/useAuth";

import { listMovements } from "@/services/movements";
import { listDebts } from "@/services/debts";
import { listGoals } from "@/services/goals";
import { listProjects } from "@/services/projects";
import { listSpaces } from "@/services/spaces";
import { listBudgets } from "@/services/budgets";

export function DataProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
const [movements, setMovements] = useState<Movement[]>([]);
const [debts, setDebts] = useState<Debt[]>([]);
const [goals, setGoals] = useState<Goal[]>([]);
const [projects, setProjects] = useState<Project[]>([]);
const [spaces, setSpaces] = useState<Space[]>([]);
const [budgets, setBudgets] = useState<Budget[]>([]);
  const refresh = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const [
      movementsData,
      debtsData,
      goalsData,
      projectsData,
      spacesData,
      budgetsData,
    ] = await Promise.all([
      listMovements(user.uid),
      listDebts(user.uid),
      listGoals(user.uid),
      listProjects(user.uid),
      listSpaces(user.uid),
      listBudgets(user.uid),
    ]);

    setMovements(movementsData);
    setDebts(debtsData);
    setGoals(goalsData);
    setProjects(projectsData);
    setSpaces(spacesData);
    setBudgets(budgetsData);

    setLoading(false);
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({
      loading,
      movements,
      debts,
      goals,
      projects,
      spaces,
      budgets,
      refresh,
    }),
    [
      loading,
      movements,
      debts,
      goals,
      projects,
      spaces,
      budgets,
      refresh,
    ]
  );

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}