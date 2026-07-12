"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Info,
  ShieldAlert,
  Sparkles,
} from "lucide-react";

import { useFinancialInsights } from "@/hooks/useFinancialInsights";
import type { FinancialInsight } from "@/hooks/useFinancialInsights";

const styles = {
  success: {
    container: "border-emerald-400/20 bg-emerald-500/10",
    icon: "bg-emerald-500/15 text-emerald-300",
    title: "text-emerald-200",
  },
  info: {
    container: "border-sky-400/20 bg-sky-500/10",
    icon: "bg-sky-500/15 text-sky-300",
    title: "text-sky-200",
  },
  warning: {
    container: "border-amber-400/20 bg-amber-500/10",
    icon: "bg-amber-500/15 text-amber-300",
    title: "text-amber-200",
  },
  danger: {
    container: "border-red-400/20 bg-red-500/10",
    icon: "bg-red-500/15 text-red-300",
    title: "text-red-200",
  },
};

function InsightIcon({
  severity,
}: {
  severity: FinancialInsight["severity"];
}) {
  const icons = {
    success: CheckCircle2,
    info: Info,
    warning: AlertTriangle,
    danger: ShieldAlert,
  };

  const Icon = icons[severity];

  return <Icon size={18} />;
}

export function FinancialInsights() {
  const insights = useFinancialInsights();

  return (
    <section className="rounded-[30px] border border-emerald-400/20 bg-gradient-to-br from-emerald-500/15 via-slate-900/90 to-slate-950 p-6 shadow-[0_20px_55px_rgba(0,0,0,0.28)]">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl bg-emerald-500/15 p-3 text-emerald-300">
          <Sparkles size={21} />
        </div>

        <div>
          <p className="text-sm font-semibold text-emerald-300">
            Bolsi Intelligence
          </p>

          <h2 className="text-xl font-black text-white">
            Recomendaciones financieras
          </h2>
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {insights.slice(0, 5).map((insight) => {
          const severityStyle = styles[insight.severity];

          return (
            <article
              key={insight.id}
              className={`flex items-start gap-3 rounded-2xl border p-4 ${severityStyle.container}`}
            >
              <div
                className={`shrink-0 rounded-xl p-2 ${severityStyle.icon}`}
              >
                <InsightIcon severity={insight.severity} />
              </div>

              <div>
                <h3
                  className={`font-bold ${severityStyle.title}`}
                >
                  {insight.title}
                </h3>

                <p className="mt-1 text-sm leading-6 text-slate-300">
                  {insight.description}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}