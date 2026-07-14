"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  CircleUserRound,
  Settings,
} from "lucide-react";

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

export function AccountMenuButton() {
  const pathname = usePathname();

  const {
    user,
    loading: authLoading,
  } = useAuth();

  const {
    loading: planLoading,
    subscriptionPlan,
    personalMode,
    activeOrganization,
  } = usePlan();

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

  const accountLabel =
    subscriptionPlan === "business"
      ? activeOrganization?.name ||
        "Cuenta empresarial"
      : personalMode === "classic"
        ? "Personal Clásica"
        : personalMode === "copilot"
          ? "Personal Copilot"
          : "Personal Premium";

  return (
    <Link
      href="/account"
      aria-label="Abrir centro de cuenta"
      title="Abrir centro de cuenta"
      className="fixed right-5 top-5 z-50 flex items-center gap-3 rounded-2xl border border-white/10 bg-[#101b2c]/95 px-3 py-2 text-white shadow-xl backdrop-blur transition hover:border-emerald-400/30 hover:bg-[#142238]"
    >
      {user.photoURL ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={user.photoURL}
          alt={displayName}
          className="h-10 w-10 rounded-xl border border-white/10 object-cover"
        />
      ) : (
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-sm font-black text-emerald-300">
          {initials}
        </div>
      )}

      <div className="hidden min-w-0 text-left sm:block">
        <p className="max-w-40 truncate text-sm font-bold">
          {displayName}
        </p>

        <div className="mt-1 flex items-center gap-1 text-xs text-slate-400">
          {subscriptionPlan === "business" ? (
            <Building2 size={13} />
          ) : (
            <CircleUserRound size={13} />
          )}

          <span className="max-w-36 truncate">
            {accountLabel}
          </span>
        </div>
      </div>

      <Settings
        size={16}
        className="hidden text-slate-400 sm:block"
      />
    </Link>
  );
}