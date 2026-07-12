import { Lightbulb, Sparkles } from "lucide-react";

type AIInsightsProps = {
  income: number;
  expenses: number;
  savingsRate: number;
  debtsToPay: number;
  goalsProgress: number;
};

export function AIInsights({
  income,
  expenses,
  savingsRate,
  debtsToPay,
  goalsProgress,
}: AIInsightsProps) {
  const insights: string[] = [];

  if (income === 0 && expenses === 0) {
    insights.push(
      "Registra tus primeros movimientos para recibir análisis personalizados."
    );
  }

  if (expenses > income && income > 0) {
    insights.push(
      "Tus gastos superan tus ingresos. Revisa las categorías con mayor consumo."
    );
  }

  if (savingsRate >= 20) {
    insights.push(
      `Estás ahorrando aproximadamente ${savingsRate}% de tus ingresos. Vas por buen camino.`
    );
  }

  if (savingsRate > 0 && savingsRate < 20) {
    insights.push(
      "Intenta elevar tu tasa de ahorro al 20% reduciendo gastos no esenciales."
    );
  }

  if (debtsToPay > 0) {
    insights.push(
      `Mantienes RD$${debtsToPay.toLocaleString(
        "es-DO"
      )} pendiente en deudas. Prioriza las de mayor interés.`
    );
  }

  if (goalsProgress >= 75) {
    insights.push(
      "Tus metas están muy avanzadas. Mantén el ritmo para completarlas pronto."
    );
  }

  if (insights.length < 3) {
    insights.push(
      "Actualiza tus presupuestos mensualmente para detectar gastos fuera de control."
    );
  }

  return (
    <section className="rounded-[30px] border border-emerald-400/20 bg-gradient-to-br from-emerald-500/15 via-slate-900/80 to-slate-950 p-6 shadow-[0_20px_55px_rgba(0,0,0,0.28)]">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl bg-emerald-500/15 p-3 text-emerald-300">
          <Sparkles size={21} />
        </div>

        <div>
          <p className="text-sm font-semibold text-emerald-300">
            Bolsi Intelligence
          </p>

          <h3 className="text-xl font-black text-white">
            Tu análisis financiero
          </h3>
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {insights.slice(0, 3).map((insight) => (
          <div
            key={insight}
            className="flex gap-3 rounded-2xl border border-white/10 bg-slate-950/50 p-4"
          >
            <Lightbulb
              size={18}
              className="mt-0.5 shrink-0 text-amber-300"
            />

            <p className="text-sm leading-6 text-slate-300">
              {insight}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}