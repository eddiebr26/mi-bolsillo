import type { LucideIcon } from "lucide-react";

type StatCardProps = {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
  tone?: "emerald" | "red" | "sky" | "violet";
};

const toneStyles = {
  emerald: {
    icon: "bg-emerald-500/15 text-emerald-300",
    accent: "text-emerald-300",
  },
  red: {
    icon: "bg-red-500/15 text-red-300",
    accent: "text-red-300",
  },
  sky: {
    icon: "bg-sky-500/15 text-sky-300",
    accent: "text-sky-300",
  },
  violet: {
    icon: "bg-violet-500/15 text-violet-300",
    accent: "text-violet-300",
  },
};

export function StatCard({
  title,
  value,
  description,
  icon: Icon,
  tone = "emerald",
}: StatCardProps) {
  const styles = toneStyles[tone];

  return (
    <article className="rounded-[28px] border border-white/10 bg-slate-900/70 p-5 shadow-[0_18px_45px_rgba(0,0,0,0.22)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-400">{title}</p>

          <h2 className={`mt-3 text-3xl font-black ${styles.accent}`}>
            {value}
          </h2>
        </div>

        <div className={`rounded-2xl p-3 ${styles.icon}`}>
          <Icon size={20} />
        </div>
      </div>

      <p className="mt-4 text-sm text-slate-500">
        {description}
      </p>
    </article>
  );
}