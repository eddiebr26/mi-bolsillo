import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SummaryCardProps {
  title: string;
  value: string;
  hint: string;
  icon: ReactNode;
  accent?: "emerald" | "slate" | "sky";
}

const accentStyles = {
  emerald: "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/20",
  slate: "bg-slate-800/70 text-slate-200 ring-1 ring-white/10",
  sky: "bg-sky-500/15 text-sky-300 ring-1 ring-sky-400/20",
};

export function SummaryCard({
  title,
  value,
  hint,
  icon,
  accent = "emerald",
}: SummaryCardProps) {
  return (
    <article className="rounded-3xl border border-white/10 bg-slate-900/70 p-4 shadow-[0_18px_45px_rgba(0,0,0,0.25)]">
      <div className={cn("mb-3 flex h-11 w-11 items-center justify-center rounded-2xl", accentStyles[accent])}>
        {icon}
      </div>
      <p className="text-sm text-slate-400">{title}</p>
      <p className="mt-1 text-xl font-semibold text-white">{value}</p>
      <p className="mt-2 text-sm text-slate-500">{hint}</p>
    </article>
  );
}
