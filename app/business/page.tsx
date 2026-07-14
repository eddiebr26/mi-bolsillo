"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  Building2,
  CircleDollarSign,
  ContactRound,
  FileText,
  Settings,
  ShieldCheck,
  UsersRound,
} from "lucide-react";

import { AppCard } from "@/components/ui/AppCard";
import { Badge } from "@/components/ui/Badge";
import { useAuth } from "@/hooks/useAuth";
import { usePlan } from "@/hooks/usePlan";

const modules = [
  {
    title: "CRM",
    description:
      "Clientes, prospectos, oportunidades y seguimiento comercial.",
    href: "/business/crm",
    icon: ContactRound,
  },
  {
    title: "Finanzas",
    description:
      "Ingresos, gastos, caja, cuentas por cobrar y cuentas por pagar.",
    href: "/business/finances",
    icon: CircleDollarSign,
  },
  {
    title: "Facturación",
    description:
      "Cotizaciones, facturas, pagos y documentos empresariales.",
    href: "/business/invoices",
    icon: FileText,
  },
  {
    title: "Equipo",
    description:
      "Miembros, roles, permisos y responsabilidades.",
    href: "/business/team",
    icon: UsersRound,
  },
  {
    title: "Reportes",
    description:
      "Indicadores de ventas, rentabilidad y desempeño.",
    href: "/business/reports",
    icon: BarChart3,
  },
  {
    title: "Auditoría",
    description:
      "Trazabilidad de cambios, usuarios y movimientos financieros.",
    href: "/business/audit",
    icon: ShieldCheck,
  },
];

export default function BusinessPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const {
    loading: planLoading,
    organizations,
    activeOrganization,
    setActiveOrganization,
  } = usePlan();

  const loading = authLoading || planLoading;

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (
      !loading &&
      user &&
      !activeOrganization &&
      organizations.length === 1
    ) {
      void setActiveOrganization(
        organizations[0].id
      );
    }
  }, [
    loading,
    user,
    activeOrganization,
    organizations,
    setActiveOrganization,
  ]);

  if (loading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#07111f] text-white">
        Cargando espacio empresarial...
      </main>
    );
  }

  if (!activeOrganization) {
    return (
      <main className="min-h-screen bg-[#07111f] px-4 py-8 text-white">
        <section className="mx-auto max-w-3xl">
          <Badge>Plan Empresas</Badge>

          <AppCard className="mt-6">
            <div className="flex flex-col items-center py-10 text-center">
              <div className="rounded-3xl bg-sky-500/15 p-5 text-sky-300">
                <Building2 size={34} />
              </div>

              <h1 className="mt-5 text-2xl font-black">
                Selecciona una empresa
              </h1>

              <p className="mt-3 max-w-lg text-sm leading-6 text-slate-400">
                Necesitas crear o seleccionar una cuenta
                empresarial para acceder al CRM, las finanzas
                y la trazabilidad.
              </p>

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  href="/account"
                  className="rounded-2xl border border-white/10 px-5 py-3 text-sm font-semibold text-slate-300"
                >
                  Ir al Centro de cuenta
                </Link>

                <Link
                  href="/business/create"
                  className="rounded-2xl bg-sky-500 px-5 py-3 text-sm font-black text-slate-950"
                >
                  Crear empresa
                </Link>
              </div>
            </div>
          </AppCard>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-8 text-white">
      <section className="mx-auto max-w-7xl">
        <Badge>Espacio empresarial</Badge>

        <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-semibold text-sky-300">
              Empresa activa
            </p>

            <h1 className="mt-2 text-4xl font-black">
              {activeOrganization.name}
            </h1>

            <p className="mt-2 text-slate-400">
              Administra clientes, ventas, finanzas,
              equipo y auditoría desde un solo lugar.
            </p>
          </div>

          <Link
            href="/account"
            className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-slate-300"
          >
            <Settings size={17} />
            Administrar cuenta
          </Link>
        </div>

        <section className="mt-8 grid gap-4 md:grid-cols-3">
          <SummaryCard
            label="Clientes"
            value="0"
            description="Clientes registrados"
          />

          <SummaryCard
            label="Por cobrar"
            value="RD$0"
            description="Balance pendiente"
          />

          <SummaryCard
            label="Actividad"
            value="0"
            description="Acciones registradas"
          />
        </section>

        <section className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {modules.map((module) => {
            const Icon = module.icon;

            return (
              <Link
                key={module.title}
                href={module.href}
              >
                <AppCard className="h-full transition hover:-translate-y-1 hover:border-sky-400/30">
                  <div className="flex items-start justify-between gap-4">
                    <div className="rounded-2xl bg-sky-500/15 p-3 text-sky-300">
                      <Icon size={22} />
                    </div>

                    <ArrowRight
                      size={18}
                      className="text-slate-500"
                    />
                  </div>

                  <h2 className="mt-5 text-xl font-black">
                    {module.title}
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    {module.description}
                  </p>
                </AppCard>
              </Link>
            );
          })}
        </section>
      </section>
    </main>
  );
}

function SummaryCard({
  label,
  value,
  description,
}: {
  label: string;
  value: string;
  description: string;
}) {
  return (
    <AppCard>
      <p className="text-sm text-slate-400">
        {label}
      </p>

      <p className="mt-3 text-3xl font-black">
        {value}
      </p>

      <p className="mt-2 text-xs text-slate-500">
        {description}
      </p>
    </AppCard>
  );
}