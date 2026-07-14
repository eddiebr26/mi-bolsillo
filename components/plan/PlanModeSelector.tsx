"use client";

import {
  Bot,
  BriefcaseBusiness,
  Check,
  LayoutDashboard,
  Sparkles,
} from "lucide-react";

import { AppCard } from "@/components/ui/AppCard";
import { usePlan } from "@/hooks/usePlan";
import type { Organization } from "@/types/organization";
type PersonalModeOption = {
  id: "classic" | "premium" | "copilot";
  title: string;
  description: string;
  icon: typeof Bot;
};

const personalModes: PersonalModeOption[] = [
  {
    id: "classic",
    title: "Clásica",
    description:
      "Interfaz sencilla, ligera y rápida para controlar tus finanzas.",
    icon: LayoutDashboard,
  },
  {
    id: "premium",
    title: "Premium",
    description:
      "Dashboard completo con métricas, reportes, metas y presupuestos.",
    icon: Sparkles,
  },
  {
    id: "copilot",
    title: "Copilot",
    description:
      "Experiencia avanzada con Bolsi, IA, memoria y acciones automáticas.",
    icon: Bot,
  },
];

export function PlanModeSelector() {
  const {
    loading,
    subscriptionPlan,
    personalMode,
    organizations,
    activeOrganizationId,
    setPersonalMode,
    setActiveOrganization,
    setSubscriptionPlan,
  } = usePlan();

  if (loading) {
    return (
      <AppCard>
        <p className="text-sm text-slate-400">
          Cargando preferencias...
        </p>
      </AppCard>
    );
  }

  return (
    <section className="space-y-6">
      <AppCard>
        <div>
          <p className="text-sm font-semibold text-emerald-300">
            Plan Personal
          </p>

          <h2 className="mt-2 text-2xl font-black text-white">
            Elige tu experiencia
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Puedes cambiar de interfaz sin perder tus datos.
          </p>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {personalModes.map((mode) => {
            const Icon = mode.icon;

            const active =
              subscriptionPlan === "personal" &&
              personalMode === mode.id;

            return (
              <button
                key={mode.id}
                type="button"
                onClick={() =>
                  void setPersonalMode(mode.id)
                }
                className={`relative rounded-3xl border p-5 text-left transition ${
                  active
                    ? "border-emerald-400/50 bg-emerald-500/10"
                    : "border-white/10 bg-slate-950/50 hover:border-emerald-400/20"
                }`}
              >
                {active ? (
                  <div className="absolute right-4 top-4 rounded-full bg-emerald-500 p-1 text-slate-950">
                    <Check size={14} />
                  </div>
                ) : null}

                <div
                  className={`w-fit rounded-2xl p-3 ${
                    active
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-white/5 text-slate-400"
                  }`}
                >
                  <Icon size={21} />
                </div>

                <h3 className="mt-4 font-black text-white">
                  {mode.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  {mode.description}
                </p>
              </button>
            );
          })}
        </div>
      </AppCard>

      <AppCard>
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-sky-500/15 p-3 text-sky-300">
            <BriefcaseBusiness size={21} />
          </div>

          <div>
            <p className="text-sm font-semibold text-sky-300">
              Plan Empresas
            </p>

            <h2 className="text-xl font-black text-white">
              CRM y finanzas empresariales
            </h2>
          </div>
        </div>

        <p className="mt-4 text-sm leading-6 text-slate-400">
          Administra clientes, ventas, cobros, gastos, miembros y
          trazabilidad financiera.
        </p>

        {organizations.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed border-white/10 p-5">
            <p className="text-sm font-semibold text-white">
              Todavía no tienes una empresa registrada.
            </p>

            <p className="mt-2 text-sm text-slate-500">
              Más adelante agregaremos el formulario para crear tu primera
              empresa.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-3">
            {organizations.map((organization: Organization) => {
              const active =
                subscriptionPlan === "business" &&
                activeOrganizationId === organization.id;

              return (
                <button
                  key={organization.id}
                  type="button"
                  onClick={() =>
                    void setActiveOrganization(
                      organization.id
                    )
                  }
                  className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left ${
                    active
                      ? "border-sky-400/40 bg-sky-500/10"
                      : "border-white/10 bg-slate-950/50"
                  }`}
                >
                  <div>
                    <p className="font-bold text-white">
                      {organization.name}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      {organization.legalName ||
                        "Empresa registrada"}
                    </p>
                  </div>

                  {active ? (
                    <Check
                      size={18}
                      className="text-sky-300"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
        )}

        {subscriptionPlan === "business" ? (
          <button
            type="button"
            onClick={() =>
              void setSubscriptionPlan("personal")
            }
            className="mt-5 rounded-2xl border border-white/10 px-4 py-3 text-sm font-semibold text-slate-300"
          >
            Volver al Plan Personal
          </button>
        ) : null}
      </AppCard>
    </section>
  );
}