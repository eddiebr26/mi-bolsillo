"use client";

import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  Banknote,
  FolderKanban,
  PiggyBank,
  ReceiptText,
  Target,
  WalletCards,
} from "lucide-react";

import { BottomNavigation } from "@/components/navigation/BottomNavigation";
import { AppCard } from "@/components/ui/AppCard";
import { AIInsights } from "@/components/dashboard/premium/AIInsights";
import { FinanceOverviewChart } from "@/components/dashboard/premium/FinanceOverviewChart";
import { StatCard } from "@/components/dashboard/premium/StatCard";

import { useAuth } from "@/hooks/useAuth";
import { useData } from "@/hooks/useData";
import { useStatistics } from "@/hooks/useStatistics";

const currencyFormatter = new Intl.NumberFormat("es-DO", {
  style: "currency",
  currency: "DOP",
  maximumFractionDigits: 0,
});

export function Dashboard() {
  const { user } = useAuth();

  const {
    loading,
    movements,
    debts,
    goals,
    projects,
    budgets,
  } = useData();

  const stats = useStatistics();

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#07111f] text-white">
        Cargando tu información financiera...
      </main>
    );
  }

  const displayName =
    user?.displayName?.split(" ")[0] ||
    user?.email?.split("@")[0] ||
    "Edili";

  const recentMovements = movements
    .slice()
    .sort(
      (a, b) =>
        new Date(b.date).getTime() -
        new Date(a.date).getTime()
    )
    .slice(0, 5);

  const pendingDebts = debts
    .filter((debt) => debt.status === "pending")
    .slice(0, 3);

  const activeGoals = goals
    .filter(
      (goal) => goal.currentAmount < goal.targetAmount
    )
    .slice(0, 3);

  const activeProjects = projects
    .filter((project) => project.status === "active")
    .slice(0, 3);

  return (
    <main className="min-h-screen bg-[#07111f] px-4 pb-28 pt-6 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="rounded-[34px] border border-white/10 bg-gradient-to-br from-slate-900 via-slate-900/90 to-emerald-950/50 p-6 shadow-[0_24px_65px_rgba(0,0,0,0.3)] md:p-8">
          <p className="text-sm font-semibold text-emerald-300">
            Mi Bolsillo Premium
          </p>

          <div className="mt-3 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <h1 className="text-3xl font-black sm:text-4xl">
                Hola, {displayName} 👋
              </h1>

              <p className="mt-2 max-w-2xl text-slate-400">
                Aquí tienes una vista completa de tu situación
                financiera actual.
              </p>
            </div>

            <div className="rounded-3xl border border-emerald-400/20 bg-emerald-500/10 px-5 py-4">
              <p className="text-sm text-emerald-200">
                Score financiero
              </p>

              <p className="mt-1 text-3xl font-black text-white">
                {stats.score}
              </p>

              <p className="text-xs text-slate-400">
                {stats.score >= 800
                  ? "Excelente"
                  : stats.score >= 650
                    ? "Buen estado"
                    : "Necesita atención"}
              </p>
            </div>
          </div>
        </header>

        <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Balance"
            value={currencyFormatter.format(stats.balance)}
            description="Ingresos menos gastos acumulados."
            icon={WalletCards}
            tone="sky"
          />

          <StatCard
            title="Ingresos"
            value={currencyFormatter.format(stats.income)}
            description="Dinero registrado como ingreso."
            icon={ArrowUpRight}
            tone="emerald"
          />

          <StatCard
            title="Gastos"
            value={currencyFormatter.format(stats.expenses)}
            description="Dinero utilizado en gastos."
            icon={ArrowDownRight}
            tone="red"
          />

          <StatCard
            title="Ahorro"
            value={currencyFormatter.format(stats.savings)}
            description={`Tasa de ahorro: ${stats.savingsRate}%`}
            icon={PiggyBank}
            tone="violet"
          />
        </section>

        <section className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_0.8fr]">
          <FinanceOverviewChart movements={movements} />

          <AIInsights
            income={stats.income}
            expenses={stats.expenses}
            savingsRate={stats.savingsRate}
            debtsToPay={stats.debtsToPay}
            goalsProgress={stats.goalsProgress}
          />
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-3">
          <OverviewSection
            title="Metas"
            subtitle={`${goals.length} registradas`}
            href="/goals"
            icon={Target}
          >
            {activeGoals.length === 0 ? (
              <EmptyState text="No tienes metas pendientes." />
            ) : (
              activeGoals.map((goal) => {
                const progress = Math.min(
                  100,
                  Math.round(
                    (goal.currentAmount / goal.targetAmount) *
                      100
                  )
                );

                return (
                  <ProgressRow
                    key={goal.id}
                    title={goal.name}
                    detail={`${progress}% completado`}
                    progress={progress}
                  />
                );
              })
            )}
          </OverviewSection>

          <OverviewSection
            title="Deudas"
            subtitle={currencyFormatter.format(
              stats.debtsToPay
            )}
            href="/debts"
            icon={ReceiptText}
          >
            {pendingDebts.length === 0 ? (
              <EmptyState text="No tienes deudas pendientes." />
            ) : (
              pendingDebts.map((debt) => (
                <SimpleRow
                  key={debt.id}
                  title={debt.person}
                  detail={currencyFormatter.format(
                    Math.max(
                      debt.amount - debt.paidAmount,
                      0
                    )
                  )}
                />
              ))
            )}
          </OverviewSection>

          <OverviewSection
            title="Proyectos"
            subtitle={`${activeProjects.length} activos`}
            href="/projects"
            icon={FolderKanban}
          >
            {activeProjects.length === 0 ? (
              <EmptyState text="No tienes proyectos activos." />
            ) : (
              activeProjects.map((project) => (
                <SimpleRow
                  key={project.id}
                  title={project.name}
                  detail={currencyFormatter.format(
                    project.income - project.expenses
                  )}
                />
              ))
            )}
          </OverviewSection>
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
          <AppCard>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">
                  Actividad reciente
                </p>

                <h3 className="text-xl font-black text-white">
                  Últimos movimientos
                </h3>
              </div>

              <Link
                href="/movements"
                className="text-sm font-semibold text-emerald-300"
              >
                Ver todos
              </Link>
            </div>

            <div className="mt-5 space-y-3">
              {recentMovements.length === 0 ? (
                <EmptyState text="Todavía no hay movimientos." />
              ) : (
                recentMovements.map((movement) => (
                  <div
                    key={movement.id}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-slate-950/60 p-4"
                  >
                    <div>
                      <p className="font-semibold text-white">
                        {movement.title}
                      </p>

                      <p className="text-sm text-slate-500">
                        {movement.category} · {movement.date}
                      </p>
                    </div>

                    <p
                      className={
                        movement.type === "income"
                          ? "font-black text-emerald-300"
                          : "font-black text-red-300"
                      }
                    >
                      {movement.type === "income" ? "+" : "-"}
                      {currencyFormatter.format(movement.amount)}
                    </p>
                  </div>
                ))
              )}
            </div>
          </AppCard>

          <AppCard>
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-amber-500/15 p-3 text-amber-300">
                <Banknote size={20} />
              </div>

              <div>
                <p className="text-sm text-slate-400">
                  Presupuestos
                </p>

                <h3 className="text-xl font-black text-white">
                  Control mensual
                </h3>
              </div>
            </div>

            <div className="mt-6">
              <ProgressRow
                title="Uso total"
                detail={`${currencyFormatter.format(
                  stats.budgetsSpent
                )} de ${currencyFormatter.format(
                  stats.budgetsTotal
                )}`}
                progress={
                  stats.budgetsTotal > 0
                    ? Math.min(
                        100,
                        Math.round(
                          (stats.budgetsSpent /
                            stats.budgetsTotal) *
                            100
                        )
                      )
                    : 0
                }
              />

              <p className="mt-4 text-sm text-slate-500">
                {budgets.length} presupuestos registrados.
              </p>

              <Link
                href="/budgets"
                className="mt-5 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white"
              >
                Administrar presupuestos
              </Link>
            </div>
          </AppCard>
        </section>
      </div>

      <BottomNavigation />
    </main>
  );
}

function OverviewSection({
  title,
  subtitle,
  href,
  icon: Icon,
  children,
}: {
  title: string;
  subtitle: string;
  href: string;
  icon: typeof Target;
  children: React.ReactNode;
}) {
  return (
    <AppCard>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-white/5 p-3 text-emerald-300">
            <Icon size={20} />
          </div>

          <div>
            <h3 className="font-black text-white">{title}</h3>
            <p className="text-sm text-slate-500">
              {subtitle}
            </p>
          </div>
        </div>

        <Link
          href={href}
          className="text-sm font-semibold text-emerald-300"
        >
          Ver
        </Link>
      </div>

      <div className="mt-5 space-y-3">{children}</div>
    </AppCard>
  );
}

function ProgressRow({
  title,
  detail,
  progress,
}: {
  title: string;
  detail: string;
  progress: number;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="font-semibold text-white">{title}</p>
        <p className="text-xs text-slate-400">{detail}</p>
      </div>

      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-emerald-500"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

function SimpleRow({
  title,
  detail,
}: {
  title: string;
  detail: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-slate-950/60 p-4">
      <p className="font-semibold text-white">{title}</p>
      <p className="text-sm font-bold text-slate-300">
        {detail}
      </p>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/10 p-5 text-center text-sm text-slate-500">
      {text}
    </div>
  );
}