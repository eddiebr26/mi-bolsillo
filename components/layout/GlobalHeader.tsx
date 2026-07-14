"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Bot,
  BriefcaseBusiness,
  Building2,
  ChevronDown,
  CircleUserRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Settings,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useAuth } from "@/hooks/useAuth";
import { usePlan } from "@/hooks/usePlan";

const publicRoutes = [
  "/login",
  "/signup",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/privacy",
  "/terms",
];

function isPublicRoute(pathname: string): boolean {
  return publicRoutes.some(
    (route) =>
      pathname === route ||
      pathname.startsWith(`${route}/`)
  );
}

export function GlobalHeader() {
  const pathname = usePathname();
  const router = useRouter();

  const {
    user,
    loading: authLoading,
    signOutUser,
  } = useAuth();

  const {
    loading: planLoading,
    subscriptionPlan,
    personalMode,
    activeOrganization,
    organizations,
    setActiveOrganization,
    setSubscriptionPlan,
  } = usePlan();

  const [accountOpen, setAccountOpen] =
    useState(false);

  const [mobileOpen, setMobileOpen] =
    useState(false);

  const [signingOut, setSigningOut] =
    useState(false);

  const menuReference =
    useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutsideClick(
      event: MouseEvent
    ) {
      if (
        menuReference.current &&
        !menuReference.current.contains(
          event.target as Node
        )
      ) {
        setAccountOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  useEffect(() => {
    setAccountOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  if (
    authLoading ||
    planLoading ||
    !user ||
    isPublicRoute(pathname)
  ) {
    return null;
  }

  const displayName =
    user.displayName?.trim() ||
    user.email?.split("@")[0] ||
    "Mi cuenta";

  const initials =
    displayName
      .split(" ")
      .filter(Boolean)
      .map((part) => part.charAt(0))
      .join("")
      .slice(0, 2)
      .toUpperCase() || "MB";

  const workspaceLabel =
    subscriptionPlan === "business"
      ? activeOrganization?.name ||
        "Cuenta empresarial"
      : personalMode === "classic"
        ? "Personal Clásica"
        : personalMode === "copilot"
          ? "Personal Copilot"
          : "Personal Premium";

  async function handleSignOut(): Promise<void> {
    if (signingOut) return;

    setSigningOut(true);

    try {
      await signOutUser();
      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error(
        "No se pudo cerrar la sesión:",
        error
      );
    } finally {
      setSigningOut(false);
      setAccountOpen(false);
    }
  }

  async function activatePersonal(): Promise<void> {
    await setSubscriptionPlan("personal");
    router.push("/");
  }

  async function activateOrganization(
    organizationId: string
  ): Promise<void> {
    await setActiveOrganization(
      organizationId
    );

    router.push("/business");
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07111f]/95 text-white backdrop-blur-xl">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() =>
                setMobileOpen(
                  (current) => !current
                )
              }
              aria-label="Abrir navegación"
              className="rounded-xl border border-white/10 p-2 text-slate-300 md:hidden"
            >
              {mobileOpen ? (
                <X size={20} />
              ) : (
                <Menu size={20} />
              )}
            </button>

            <Link
              href={
                subscriptionPlan === "business"
                  ? "/business"
                  : "/"
              }
              className="flex items-center gap-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500 font-black text-slate-950">
                MB
              </div>

              <div className="hidden sm:block">
                <p className="font-black">
                  Mi Bolsillo
                </p>

                <p className="text-xs text-slate-500">
                  Tu centro financiero
                </p>
              </div>
            </Link>
          </div>

          <nav className="hidden items-center gap-2 md:flex">
            <HeaderLink
              href="/"
              active={pathname === "/"}
              icon={LayoutDashboard}
            >
              Inicio
            </HeaderLink>

            <HeaderLink
              href="/assistant"
              active={pathname.startsWith(
                "/assistant"
              )}
              icon={Bot}
            >
              Bolsi
            </HeaderLink>

            <HeaderLink
              href="/account"
              active={pathname.startsWith(
                "/account"
              )}
              icon={UserRound}
            >
              Cuenta
            </HeaderLink>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Notificaciones"
              className="relative rounded-xl border border-white/10 p-2.5 text-slate-300 transition hover:border-emerald-400/30 hover:text-white"
            >
              <Bell size={19} />

              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-emerald-400" />
            </button>

            <div
              ref={menuReference}
              className="relative"
            >
              <button
                type="button"
                onClick={() =>
                  setAccountOpen(
                    (current) => !current
                  )
                }
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-2 py-1.5 transition hover:border-emerald-400/30"
              >
                {user.photoURL ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.photoURL}
                    alt={displayName}
                    className="h-9 w-9 rounded-xl object-cover"
                  />
                ) : (
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-sm font-black text-emerald-300">
                    {initials}
                  </div>
                )}

                <div className="hidden min-w-0 text-left lg:block">
                  <p className="max-w-36 truncate text-sm font-bold">
                    {displayName}
                  </p>

                  <p className="max-w-40 truncate text-xs text-slate-500">
                    {workspaceLabel}
                  </p>
                </div>

                <ChevronDown
                  size={16}
                  className={`hidden text-slate-400 transition lg:block ${
                    accountOpen
                      ? "rotate-180"
                      : ""
                  }`}
                />
              </button>

              {accountOpen ? (
                <div className="absolute right-0 mt-3 w-80 overflow-hidden rounded-3xl border border-white/10 bg-[#101b2c] shadow-2xl">
                  <div className="border-b border-white/10 p-4">
                    <p className="font-black">
                      {displayName}
                    </p>

                    <p className="mt-1 truncate text-sm text-slate-400">
                      {user.email}
                    </p>
                  </div>

                  <div className="p-3">
                    <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Espacio activo
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        void activatePersonal()
                      }
                      className={`flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition ${
                        subscriptionPlan ===
                        "personal"
                          ? "bg-emerald-500/10 text-emerald-300"
                          : "text-slate-300 hover:bg-white/5"
                      }`}
                    >
                      <CircleUserRound size={18} />

                      <div>
                        <p className="text-sm font-bold">
                          Personal
                        </p>

                        <p className="text-xs text-slate-500">
                          {personalMode ===
                          "classic"
                            ? "Clásica"
                            : personalMode ===
                                "copilot"
                              ? "Copilot"
                              : "Premium"}
                        </p>
                      </div>
                    </button>

                    {organizations.map(
                      (organization) => (
                        <button
                          key={organization.id}
                          type="button"
                          onClick={() =>
                            void activateOrganization(
                              organization.id
                            )
                          }
                          className={`mt-1 flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition ${
                            activeOrganization?.id ===
                              organization.id &&
                            subscriptionPlan ===
                              "business"
                              ? "bg-sky-500/10 text-sky-300"
                              : "text-slate-300 hover:bg-white/5"
                          }`}
                        >
                          <Building2 size={18} />

                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold">
                              {
                                organization.name
                              }
                            </p>

                            <p className="text-xs text-slate-500">
                              Empresa
                            </p>
                          </div>
                        </button>
                      )
                    )}

                    <Link
                      href="/business/create"
                      className="mt-1 flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/5"
                    >
                      <Plus size={18} />
                      Crear empresa
                    </Link>
                  </div>

                  <div className="border-t border-white/10 p-3">
                    <DropdownLink
                      href="/account"
                      icon={UserRound}
                    >
                      Mi perfil
                    </DropdownLink>

                    <DropdownLink
                      href="/settings"
                      icon={Settings}
                    >
                      Configuración
                    </DropdownLink>

                    <DropdownLink
                      href="/business"
                      icon={
                        BriefcaseBusiness
                      }
                    >
                      Espacio empresarial
                    </DropdownLink>

                    <button
                      type="button"
                      onClick={() =>
                        void handleSignOut()
                      }
                      disabled={signingOut}
                      className="mt-1 flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold text-red-300 transition hover:bg-red-500/10 disabled:opacity-40"
                    >
                      <LogOut size={18} />

                      {signingOut
                        ? "Cerrando sesión..."
                        : "Cerrar sesión"}
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {mobileOpen ? (
          <nav className="border-t border-white/10 px-4 py-3 md:hidden">
            <div className="mx-auto grid max-w-7xl gap-2">
              <MobileLink
                href="/"
                icon={LayoutDashboard}
              >
                Inicio
              </MobileLink>

              <MobileLink
                href="/assistant"
                icon={Bot}
              >
                Bolsi
              </MobileLink>

              <MobileLink
                href="/account"
                icon={UserRound}
              >
                Centro de cuenta
              </MobileLink>

              <MobileLink
                href="/business"
                icon={Building2}
              >
                Empresas
              </MobileLink>
            </div>
          </nav>
        ) : null}
      </header>
    </>
  );
}

function HeaderLink({
  href,
  icon: Icon,
  active,
  children,
}: {
  href: string;
  icon: typeof Bot;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition ${
        active
          ? "bg-emerald-500/10 text-emerald-300"
          : "text-slate-400 hover:bg-white/5 hover:text-white"
      }`}
    >
      <Icon size={17} />
      {children}
    </Link>
  );
}

function DropdownLink({
  href,
  icon: Icon,
  children,
}: {
  href: string;
  icon: typeof UserRound;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold text-slate-300 transition hover:bg-white/5"
    >
      <Icon size={18} />
      {children}
    </Link>
  );
}

function MobileLink({
  href,
  icon: Icon,
  children,
}: {
  href: string;
  icon: typeof UserRound;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-slate-300 hover:bg-white/5"
    >
      <Icon size={18} />
      {children}
    </Link>
  );
}