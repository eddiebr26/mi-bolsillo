"use client";

import Link from "next/link";
import {
  Bot,
  BriefcaseBusiness,
  Building2,
  ChevronRight,
  CircleUserRound,
  LayoutDashboard,
  Mail,
  Settings,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";

import { AppCard } from "@/components/ui/AppCard";
import { Badge } from "@/components/ui/Badge";
import { useAuth } from "@/hooks/useAuth";
import { usePlan } from "@/hooks/usePlan";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

const personalModeLabels = {
  classic: "Clásica",
  premium: "Premium",
  copilot: "Copilot",
};

const personalModeIcons = {
  classic: LayoutDashboard,
  premium: Sparkles,
  copilot: Bot,
};

export default function AccountPage() {
  const { user } = useAuth(); const router = useRouter();

  const {
    loading,
    subscriptionPlan,
    personalMode,
    activeOrganization,
    organizations,
  } = usePlan();

  if (loading || !user) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#07111f] text-white">
      Cargando perfil...
    </main>
  );
}
useEffect(() => {
  if (!loading && !user) {
    router.replace("/login");
  }
}, [loading, user, router]);
  const PersonalModeIcon =
    personalModeIcons[personalMode];

  const displayName =
    user?.displayName?.trim() ||
    user?.email?.split("@")[0] ||
    "Mi cuenta";

  const initials = displayName
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-8 text-white">
      <section className="mx-auto max-w-6xl">
        <Badge>Centro de cuenta</Badge>

        <div className="mt-4">
          <h1 className="text-4xl font-black">
            Perfil de la cuenta
          </h1>

          <p className="mt-2 text-slate-400">
            Administra tu perfil, experiencia personal,
            empresas y permisos.
          </p>
        </div>

        <section className="mt-8 grid gap-6 lg:grid-cols-[340px_1fr]">
          <AppCard>
            <div className="flex flex-col items-center text-center">
              {user?.photoURL ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.photoURL}
                  alt={displayName}
                  className="h-24 w-24 rounded-3xl border border-white/10 object-cover"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-emerald-500/15 text-3xl font-black text-emerald-300">
                  {initials}
                </div>
              )}

              <h2 className="mt-5 text-2xl font-black">
                {displayName}
              </h2>

              <div className="mt-2 flex items-center gap-2 text-sm text-slate-400">
                <Mail size={15} />
                {user?.email || "Correo no disponible"}
              </div>

              <div className="mt-5 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-300">
                {subscriptionPlan === "business"
                  ? "Plan Empresas"
                  : "Plan Personal"}
              </div>
            </div>

            <div className="mt-7 space-y-3 border-t border-white/10 pt-6">
              <AccountDetail
                icon={ShieldCheck}
                label="Estado"
                value={
                  user?.emailVerified
                    ? "Cuenta verificada"
                    : "Pendiente de verificar"
                }
              />

              <AccountDetail
                icon={CircleUserRound}
                label="Usuario"
                value={user?.uid ? "Activo" : "Invitado"}
              />
            </div>
          </AppCard>

          <div className="space-y-6">
            <AppCard>
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-emerald-500/15 p-3 text-emerald-300">
                  <PersonalModeIcon size={21} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-emerald-300">
                    Experiencia personal
                  </p>

                  <h2 className="text-xl font-black">
                    Modo {personalModeLabels[personalMode]}
                  </h2>
                </div>
              </div>

              <p className="mt-4 text-sm leading-6 text-slate-400">
                Tu Plan Personal mantiene las experiencias
                Clásica, Premium y Copilot. Puedes cambiar
                entre ellas sin perder información.
              </p>

              <Link
                href="/settings"
                className="mt-5 flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/50 p-4 transition hover:border-emerald-400/30"
              >
                <div className="flex items-center gap-3">
                  <Settings
                    size={19}
                    className="text-emerald-300"
                  />

                  <div>
                    <p className="font-bold">
                      Cambiar experiencia
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Clásica, Premium o Copilot
                    </p>
                  </div>
                </div>

                <ChevronRight size={18} />
              </Link>
            </AppCard>

            <AppCard>
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-sky-500/15 p-3 text-sky-300">
                  <BriefcaseBusiness size={21} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-sky-300">
                    Cuentas empresariales
                  </p>

                  <h2 className="text-xl font-black">
                    Empresas y organizaciones
                  </h2>
                </div>
              </div>

              {organizations.length === 0 ? (
                <div className="mt-5 rounded-2xl border border-dashed border-white/10 p-5">
                  <Building2
                    size={24}
                    className="text-slate-500"
                  />

                  <p className="mt-3 font-bold">
                    No tienes empresas registradas
                  </p>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Desde aquí podrás crear una cuenta
                    empresarial y administrar su CRM,
                    finanzas, equipo y auditoría.
                  </p>

                  <Link
                    href="/business/create"
                    className="mt-5 inline-flex rounded-2xl bg-sky-500 px-4 py-3 text-sm font-bold text-slate-950"
                  >
                    Crear empresa
                  </Link>
                </div>
              ) : (
                <div className="mt-5 space-y-3">
                  {organizations.map((organization) => {
                    const active =
                      activeOrganization?.id ===
                      organization.id;

                    return (
                      <Link
                        key={organization.id}
                        href="/business"
                        className={`flex items-center justify-between rounded-2xl border p-4 ${
                          active
                            ? "border-sky-400/40 bg-sky-500/10"
                            : "border-white/10 bg-slate-950/50"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="rounded-xl bg-sky-500/15 p-2 text-sky-300">
                            <Building2 size={18} />
                          </div>

                          <div>
                            <p className="font-bold">
                              {organization.name}
                            </p>

                            <p className="mt-1 text-sm text-slate-500">
                              {organization.legalName ||
                                "Cuenta empresarial"}
                            </p>
                          </div>
                        </div>

                        <ChevronRight size={18} />
                      </Link>
                    );
                  })}
                </div>
              )}
            </AppCard>

            <AppCard>
              <h2 className="font-black">
                Accesos de la cuenta
              </h2>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <AccountLink
                  href="/profile"
                  icon={UserRound}
                  title="Datos personales"
                  description="Nombre, fotografía y contacto"
                />

                <AccountLink
                  href="/settings"
                  icon={Settings}
                  title="Configuración"
                  description="Plan, interfaz y preferencias"
                />

                <AccountLink
                  href="/assistant"
                  icon={Bot}
                  title="Bolsi Copilot"
                  description="Asistente financiero inteligente"
                />

                <AccountLink
                  href="/assistant-classic"
                  icon={LayoutDashboard}
                  title="Bolsi Clásico"
                  description="Experiencia rápida y sencilla"
                />
              </div>
            </AppCard>
          </div>
        </section>
      </section>
    </main>
  );
}

function AccountDetail({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof ShieldCheck;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-slate-950/50 p-3">
      <Icon
        size={18}
        className="text-slate-400"
      />

      <div>
        <p className="text-xs text-slate-500">
          {label}
        </p>

        <p className="mt-1 text-sm font-semibold">
          {value}
        </p>
      </div>
    </div>
  );
}

function AccountLink({
  href,
  icon: Icon,
  title,
  description,
}: {
  href: string;
  icon: typeof UserRound;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/50 p-4 transition hover:border-emerald-400/30"
    >
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-white/5 p-2 text-slate-300">
          <Icon size={18} />
        </div>

        <div>
          <p className="font-bold">
            {title}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {description}
          </p>
        </div>
      </div>

      <ChevronRight size={17} />
    </Link>
  );
}