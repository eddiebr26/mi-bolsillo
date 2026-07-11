"use client";

import { useEffect, useMemo, useState } from "react";

import { FinanceChart } from "@/components/dashboard/FinanceChart";
import { BolsiCard } from "@/components/bolsi/BolsiCard";
import { RecentMovements } from "@/components/dashboard/RecentMovements";
import { BottomNavigation } from "@/components/navigation/BottomNavigation";
import { AppCard } from "@/components/ui/AppCard";
import { Button } from "@/components/ui/Button";
import { InviteModal } from "@/components/ui/InviteModal";

import { DashboardHeader } from "@/components/dashboard/sections/DashboardHeader";
import { BalanceCard } from "@/components/dashboard/sections/BalanceCard";
import { StatsGrid } from "@/components/dashboard/sections/StatsGrid";

import { BudgetCard } from "@/features/budgets/BudgetCard";
import { FinancialCalendar } from "@/features/calendar/FinancialCalendar";
import { AddDebtModal } from "@/features/debts/AddDebtModal";
import { DebtsSummary } from "@/features/debts/DebtsSummary";
import { AddGoalModal } from "@/features/goals/AddGoalModal";
import { GoalsSummary } from "@/features/goals/GoalsSummary";
import { AddMovementModal } from "@/features/movements/AddMovementModal";
import { AddProjectModal } from "@/features/projects/AddProjectModal";
import { MonthlyProgress } from "@/features/progress/ProgressCard";
import { ProjectsSummary } from "@/features/projects/ProjectsSummary";
import { ReportsSummary } from "@/features/reports/ReportsSummary";
import { FinancialScore } from "@/features/score/FinancialScore";
import { CreateSpaceModal } from "@/features/spaces/CreateSpaceModal";
import { SpaceSwitcher } from "@/features/spaces/SpaceSwitcher";

import { useAuth } from "@/hooks/useAuth";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { getBolsiMessage } from "@/services/bolsi.service";
import {
  loadDashboardData,
  saveDebt,
  saveGoal,
  saveMovement,
  saveProject,
} from "@/services/dashboardData";
import { createSpace } from "@/services/spaces";

import type { Debt } from "@/types/debt";
import type { Goal } from "@/types/goal";
import type { Movement } from "@/types/movement";
import type { Project } from "@/types/project";
import type { Space } from "@/types/space";

export function Dashboard() {
  const { user } = useAuth();

  const [movements, setMovements] = useLocalStorage<Movement[]>(
    "mi-bolsillo-movements",
    []
  );

  const [debts, setDebts] = useLocalStorage<Debt[]>(
    "mi-bolsillo-debts",
    []
  );

  const [projects, setProjects] = useLocalStorage<Project[]>(
    "mi-bolsillo-projects",
    []
  );

  const [goals, setGoals] = useLocalStorage<Goal[]>(
    "mi-bolsillo-goals",
    []
  );

  const [spaces, setSpaces] = useLocalStorage<Space[]>(
    "mi-bolsillo-spaces",
    []
  );

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDebtModalOpen, setIsDebtModalOpen] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isCreateSpaceModalOpen, setIsCreateSpaceModalOpen] =
    useState(false);

  const [activeSpaceId, setActiveSpaceId] = useState("");

  useEffect(() => {
    async function loadData() {
      if (!user) return;

      try {
        const data = await loadDashboardData(user.uid);

        setSpaces(data.spaces);
        setMovements(data.movements);
        setDebts(data.debts);
        setProjects(data.projects);
        setGoals(data.goals);

        if (data.spaces.length > 0) {
          setActiveSpaceId((current) => current || data.spaces[0].id);
        }
      } catch (error) {
        console.error("No se pudo cargar el Dashboard:", error);

        setSpaces([]);
        setMovements([]);
        setDebts([]);
        setProjects([]);
        setGoals([]);
      }
    }

    void loadData();
  }, [
    user,
    setDebts,
    setGoals,
    setMovements,
    setProjects,
    setSpaces,
  ]);

  const activeSpace =
    spaces.find((space) => space.id === activeSpaceId) ?? spaces[0];

  const visibleMovements = useMemo(
    () =>
      activeSpaceId
        ? movements.filter(
            (movement) => movement.spaceId === activeSpaceId
          )
        : movements,
    [movements, activeSpaceId]
  );

  const visibleDebts = useMemo(
    () =>
      activeSpaceId
        ? debts.filter((debt) => debt.spaceId === activeSpaceId)
        : debts,
    [debts, activeSpaceId]
  );

  const visibleProjects = useMemo(
    () =>
      activeSpaceId
        ? projects.filter(
            (project) => project.spaceId === activeSpaceId
          )
        : projects,
    [projects, activeSpaceId]
  );

  const visibleGoals = useMemo(
    () =>
      activeSpaceId
        ? goals.filter((goal) => goal.spaceId === activeSpaceId)
        : goals,
    [goals, activeSpaceId]
  );

  const summary = useMemo(() => {
    const income = visibleMovements
      .filter((movement) => movement.type === "income")
      .reduce((total, movement) => total + movement.amount, 0);

    const expense = visibleMovements
      .filter((movement) => movement.type === "expense")
      .reduce((total, movement) => total + movement.amount, 0);

    return {
      balance: income - expense,
      income,
      expense,
    };
  }, [visibleMovements]);

  const totalDebts = useMemo(
    () =>
      visibleDebts.reduce(
        (total, debt) => total + debt.amount,
        0
      ),
    [visibleDebts]
  );

  const totalGoalsSaved = useMemo(
    () =>
      visibleGoals.reduce(
        (total, goal) => total + goal.currentAmount,
        0
      ),
    [visibleGoals]
  );

  const bolsiMessage = getBolsiMessage({
    income: summary.income,
    expenses: summary.expense,
    debts: totalDebts,
    goals: visibleGoals.length,
    movements: visibleMovements.length,
  });

  const recentMovementItems = useMemo(
    () =>
      visibleMovements
        .slice()
        .sort(
          (a, b) =>
            new Date(b.date).getTime() -
            new Date(a.date).getTime()
        )
        .map((movement) => ({
          id: movement.id,
          title: movement.title,
          category: movement.category,
          amount: `${
            movement.type === "income" ? "+" : "-"
          } RD$${movement.amount.toLocaleString("es-DO")}`,
          date: movement.date,
          type: movement.type,
        })),
    [visibleMovements]
  );

  async function handleAddMovement(movement: Movement) {
    if (!user) return;

    const movementWithSpace: Movement = {
      ...movement,
      ownerId: user.uid,
      createdBy: user.uid,
      spaceId: activeSpaceId || "space-personal",
    };

    const savedMovement = await saveMovement(
      user.uid,
      movementWithSpace
    );

    setMovements((current) => [savedMovement, ...current]);
  }

  async function handleAddDebt(debt: Debt) {
    if (!user) return;

    const debtWithSpace: Debt = {
      ...debt,
      ownerId: user.uid,
      spaceId: activeSpaceId || "space-personal",
    };

    const result = await saveDebt(user.uid, debtWithSpace);

    const savedDebt: Debt =
      typeof result === "string"
        ? {
            ...debtWithSpace,
            id: result,
          }
        : result;

    setDebts((current) => [savedDebt, ...current]);
  }

  async function handleAddProject(project: Project) {
    if (!user) return;

    const projectWithSpace: Project = {
      ...project,
      ownerId: user.uid,
      spaceId: activeSpaceId || "space-personal",
    };

    const result = await saveProject(
      user.uid,
      projectWithSpace
    );

    const savedProject: Project =
      typeof result === "string"
        ? {
            ...projectWithSpace,
            id: result,
          }
        : result;

    setProjects((current) => [savedProject, ...current]);
  }

  async function handleAddGoal(goal: Goal) {
    if (!user) return;

    const goalWithSpace: Goal = {
      ...goal,
      ownerId: user.uid,
      spaceId: activeSpaceId || "space-personal",
    };

    const result = await saveGoal(user.uid, goalWithSpace);

    const savedGoal: Goal =
      typeof result === "string"
        ? {
            ...goalWithSpace,
            id: result,
          }
        : result;

    setGoals((current) => [savedGoal, ...current]);
  }

  async function handleCreateSpace(space: Space) {
    if (!user) return;

    const savedSpace = await createSpace(user.uid, {
      ...space,
      ownerId: user.uid,
    });

    setSpaces((current) => {
      const withoutTemporaryPersonal = current.filter(
        (item) =>
          !(
            item.id === "space-personal" &&
            item.ownerId === user.uid
          )
      );

      return [savedSpace, ...withoutTemporaryPersonal];
    });

    setActiveSpaceId(savedSpace.id);
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col pb-24 pt-4 sm:pt-8">
      <DashboardHeader
        activeSpace={activeSpace}
        onAddMovement={() => setIsModalOpen(true)}
      />

      <section className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <BalanceCard
          balance={summary.balance}
          income={summary.income}
          expense={summary.expense}
        />

        <BolsiCard message={bolsiMessage} />
      </section>

      <StatsGrid
        income={summary.income}
        expense={summary.expense}
        balance={summary.balance}
      />

      <section className="mt-6">
        <FinanceChart />
      </section>

      <section className="mt-6">
        <MonthlyProgress
          income={summary.income}
          expenses={summary.expense}
          debts={totalDebts}
          goals={visibleGoals.length}
        />
      </section>

      <section className="mt-6 space-y-4">
        <FinancialScore
          income={summary.income}
          expenses={summary.expense}
          debts={totalDebts}
          goalsSaved={totalGoalsSaved}
        />

        <FinancialCalendar />
        <BudgetCard />
      </section>

      <section className="mt-6 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4">
          <SpaceSwitcher
            spaces={spaces}
            activeSpaceId={activeSpaceId}
            onSelectSpace={setActiveSpaceId}
            onInvite={() => setIsInviteModalOpen(true)}
            onCreateSpace={() =>
              setIsCreateSpaceModalOpen(true)
            }
          />

          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm text-slate-400">
                Movimientos recientes
              </p>

              <h3 className="text-lg font-semibold text-white">
                Tu historial activo
              </h3>
            </div>

            <Button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-300"
            >
              + Agregar
            </Button>
          </div>

          <RecentMovements items={recentMovementItems} />
        </div>

        <div className="space-y-4">
          <DebtsSummary
            debts={visibleDebts}
            onAddDebt={() => setIsDebtModalOpen(true)}
          />

          <ProjectsSummary
            projects={visibleProjects}
            onCreateProject={() =>
              setIsProjectModalOpen(true)
            }
          />

          <GoalsSummary
            goals={visibleGoals}
            onCreateGoal={() => setIsGoalModalOpen(true)}
          />

          <ReportsSummary
            movements={visibleMovements}
            debts={visibleDebts}
            goals={visibleGoals}
            projects={visibleProjects}
          />

          <div className="rounded-[28px] border border-white/10 bg-slate-900/70 p-5 shadow-[0_18px_45px_rgba(0,0,0,0.25)]">
            <p className="text-sm text-slate-400">
              Espacio activo
            </p>

            <h3 className="mt-1 text-lg font-semibold text-white">
              {activeSpace?.icon ?? "👤"}{" "}
              {activeSpace?.name ?? "Personal"}
            </h3>

            <div className="mt-4">
              <AppCard className="border border-emerald-400/15 bg-emerald-500/10 p-4">
                <p className="font-medium text-white">
                  {activeSpace?.members ?? "Solo tú"}
                </p>

                <p className="mt-1 text-sm text-slate-400">
                  Los movimientos y estadísticas corresponden a este espacio.
                </p>
              </AppCard>
            </div>
          </div>
        </div>
      </section>

      <AddMovementModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleAddMovement}
        spaceId={activeSpaceId || "space-personal"}
      />

      <AddDebtModal
        isOpen={isDebtModalOpen}
        onClose={() => setIsDebtModalOpen(false)}
        onSave={handleAddDebt}
        spaceId={activeSpaceId || "space-personal"}
      />

      <AddProjectModal
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        onSave={handleAddProject}
        spaceId={activeSpaceId || "space-personal"}
      />

      <AddGoalModal
        isOpen={isGoalModalOpen}
        onClose={() => setIsGoalModalOpen(false)}
        onSave={handleAddGoal}
        spaceId={activeSpaceId || "space-personal"}
      />

      <CreateSpaceModal
        isOpen={isCreateSpaceModalOpen}
        onClose={() => setIsCreateSpaceModalOpen(false)}
        onSave={handleCreateSpace}
        ownerId={user?.uid ?? ""}
      />

      <InviteModal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
      />

      <BottomNavigation />
    </div>
  );
}