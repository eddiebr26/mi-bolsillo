"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Calendar,
  House,
  User,
  Wallet2,
} from "lucide-react";

const items = [
  {
    label: "Inicio",
    href: "/",
    icon: House,
  },
  {
    label: "Movimientos",
    href: "/movements",
    icon: Wallet2,
  },
  {
    label: "Calendario",
    href: "/calendar",
    icon: Calendar,
  },
  {
    label: "Reportes",
    href: "/reports",
    icon: BarChart3,
  },
  {
    label: "Perfil",
    href: "/profile",
    icon: User,
  },
];

export function BottomNavigation() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-[#07111f]/95 backdrop-blur-xl lg:hidden">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-2 py-2">
        {items.map(({ label, href, icon: Icon }) => {
          const active = pathname === href;

          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-1 flex-col items-center justify-center gap-1 rounded-2xl py-2 text-[11px] font-medium transition ${
                active
                  ? "text-emerald-400"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Icon size={20} />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}