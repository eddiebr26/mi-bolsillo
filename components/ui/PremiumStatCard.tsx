import type { ReactNode } from "react";

type PremiumStatCardProps = {
  title: string;
  value: string;
  hint: string;
  icon: ReactNode;
  trend?: string;
  tone?: "green" | "red" | "blue";
};

const tones = {
  green: "from-emerald-500/20 to-emerald-500/5 text-emerald-300",
  red: "from-red-500/20 to-red-500/5 text-red-300",
  blue: "from-sky-500/20 to-sky-500/5 text-sky-300",
};

export function PremiumStatCard({
  title,
  value,
  hint,
  icon,
  trend = "↑ 0%",
  tone = "green",
}: PremiumStatCardProps) {
  return (
    <div
      className={`rounded-[28px] border border-white/10 bg-gradient-to-br ${tones[tone]} p-5 shadow-lg transition hover:-translate-y-1 hover:bg-white/10`}
    >
      <div className="flex items-center justify-between">
        <div className="rounded-2xl bg-white/10 p-3">{icon}</div>

        <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold">
          {trend}
        </span>
      </div>

      <p className="mt-5 text-sm text-slate-300">{title}</p>
      <h3 className="mt-1 text-2xl font-black text-white">{value}</h3>
      <p className="mt-2 text-sm text-slate-400">{hint}</p>
    </div>
  );
}