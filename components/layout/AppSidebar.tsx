"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  ArrowLeftRight,
  Wallet,
  Target,
  FolderKanban,
  PieChart,
  Calendar,
  User,
  Settings,
} from "lucide-react";

const items = [
  {
    title: "Dashboard",
    href: "/",
    icon: Home,
  },
  {
    title: "Movimientos",
    href: "/movements",
    icon: ArrowLeftRight,
  },
  {
    title: "Presupuestos",
    href: "/budgets",
    icon: Wallet,
  },
  {
    title: "Metas",
    href: "/goals",
    icon: Target,
  },
  {
    title: "Proyectos",
    href: "/projects",
    icon: FolderKanban,
  },
  {
    title: "Reportes",
    href: "/reports",
    icon: PieChart,
  },
  {
    title: "Calendario",
    href: "/calendar",
    icon: Calendar,
  },
  {
    title: "Perfil",
    href: "/profile",
    icon: User,
  },
  {
    title: "Configuración",
    href: "/settings",
    icon: Settings,
  },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex w-72 flex-col border-r border-white/10 bg-slate-950 p-6">
      <h1 className="text-3xl font-black text-white">
        Mi Bolsillo
      </h1>

      <p className="mt-1 text-sm text-slate-400">
        Finanzas Inteligentes
      </p>

      <nav className="mt-10 space-y-2">
        {items.map((item) => {
          const Icon = item.icon;

          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-2xl px-4 py-3 transition
              ${
                active
                  ? "bg-emerald-500 text-slate-900"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              <Icon size={18} />

              {item.title}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}