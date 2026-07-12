"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { DataContext } from "@/contexts/DataContext";
import { useAuth } from "@/hooks/useAuth";

import { subscribeToMovements } from "@/services/movements";
import { subscribeToDebts } from "@/services/debts";
import { subscribeToGoals } from "@/services/goals";
import { subscribeToProjects } from "@/services/projects";
import { subscribeToBudgets } from "@/services/budgets";
import { subscribeToSpaces } from "@/services/spaces";

import type { Movement } from "@/types/movement";
import type { Debt } from "@/types/debt";
import type { Goal } from "@/types/goal";
import type { Project } from "@/types/project";
import type { Budget } from "@/types/budget";
import type { Space } from "@/types/space";

type DataProviderProps = {
  children: ReactNode;
};

type LoadingState = {
  movements: boolean;
  debts: boolean;
  goals: boolean;
  projects: boolean;
  budgets: boolean;
  spaces: boolean;
};

const initialLoadingState: LoadingState = {
  movements: true,
  debts: true,
  goals: true,
  projects: true,
  budgets: true,
  spaces: true,
};

export function DataProvider({
  children,
}: DataProviderProps) {
  const { user, loading: authLoading } = useAuth();

  const [movements, setMovements] = useState<Movement[]>([]);
  const [debts, setDebts] = useState<Debt[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [spaces, setSpaces] = useState<Space[]>([]);

  const [loadingState, setLoadingState] =
    useState<LoadingState>(initialLoadingState);

  const [subscriptionVersion, setSubscriptionVersion] =
    useState(0);

  const setCollectionLoaded = useCallback(
    (collectionName: keyof LoadingState) => {
      setLoadingState((current) => ({
        ...current,
        [collectionName]: false,
      }));
    },
    []
  );

  const clearData = useCallback(() => {
    setMovements([]);
    setDebts([]);
    setGoals([]);
    setProjects([]);
    setBudgets([]);
    setSpaces([]);

    setLoadingState({
      movements: false,
      debts: false,
      goals: false,
      projects: false,
      budgets: false,
      spaces: false,
    });
  }, []);

  const refresh = useCallback(async () => {
    setLoadingState(initialLoadingState);
    setSubscriptionVersion((current) => current + 1);
  }, []);

  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!user) {
      clearData();
      return;
    }

    setLoadingState(initialLoadingState);

    const handleError = (
      collectionName: keyof LoadingState,
      error: Error
    ) => {
      console.error(
        `Error sincronizando ${collectionName}:`,
        error
      );

      setCollectionLoaded(collectionName);
    };

    const unsubscribeMovements = subscribeToMovements(
      user.uid,
      (data) => {
        setMovements(data);
        setCollectionLoaded("movements");
      },
      (error) => handleError("movements", error)
    );

    const unsubscribeDebts = subscribeToDebts(
      user.uid,
      (data) => {
        setDebts(data);
        setCollectionLoaded("debts");
      },
      (error) => handleError("debts", error)
    );

    const unsubscribeGoals = subscribeToGoals(
      user.uid,
      (data) => {
        setGoals(data);
        setCollectionLoaded("goals");
      },
      (error) => handleError("goals", error)
    );

    const unsubscribeProjects = subscribeToProjects(
      user.uid,
      (data) => {
        setProjects(data);
        setCollectionLoaded("projects");
      },
      (error) => handleError("projects", error)
    );

    const unsubscribeBudgets = subscribeToBudgets(
      user.uid,
      (data) => {
        setBudgets(data);
        setCollectionLoaded("budgets");
      },
      (error) => handleError("budgets", error)
    );

    const unsubscribeSpaces = subscribeToSpaces(
      user.uid,
      (data) => {
        setSpaces(data);
        setCollectionLoaded("spaces");
      },
      (error) => handleError("spaces", error)
    );

    return () => {
      unsubscribeMovements();
      unsubscribeDebts();
      unsubscribeGoals();
      unsubscribeProjects();
      unsubscribeBudgets();
      unsubscribeSpaces();
    };
  }, [
    authLoading,
    user,
    subscriptionVersion,
    clearData,
    setCollectionLoaded,
  ]);

  const loading =
    authLoading ||
    Object.values(loadingState).some(Boolean);

  const value = useMemo(
    () => ({
      loading,
      movements,
      debts,
      goals,
      projects,
      budgets,
      spaces,
      refresh,
    }),
    [
      loading,
      movements,
      debts,
      goals,
      projects,
      budgets,
      spaces,
      refresh,
    ]
  );

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}