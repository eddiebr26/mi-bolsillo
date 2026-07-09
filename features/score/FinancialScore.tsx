import { AppCard } from "@/components/ui/AppCard";
import { Badge } from "@/components/ui/Badge";

export function FinancialScore({
  income,
  expenses,
  debts,
  goalsSaved,
}: {
  income: number;
  expenses: number;
  debts: number;
  goalsSaved: number;
}) {
  let score = 70;
  if (income > expenses) score += 10;
  if (goalsSaved > 0) score += 10;
  if (debts === 0) score += 10;
  if (expenses > income) score -= 15;
  score = Math.max(0, Math.min(100, score));

  const label =
    score >= 90 ? "Excelente" : score >= 75 ? "Muy bien" : score >= 60 ? "Estable" : "Cuidado";

  return (
    <AppCard>
      <div className="flex items-center justify-between">
        <div>
          <Badge>Score financiero</Badge>
          <h3 className="mt-3 text-4xl font-black">{score}/100</h3>
          <p className="text-slate-300">{label}</p>
        </div>
        <div className="text-5xl">🧠</div>
      </div>
      <div className="mt-4 h-3 rounded-full bg-white/10">
        <div className="h-3 rounded-full bg-emerald-500" style={{ width: `${score}%` }} />
      </div>
      <p className="mt-4 text-sm text-slate-300">
        Bolsi está midiendo tus hábitos, no tu riqueza. Aquí gana quien se organiza. 😎
      </p>
    </AppCard>
  );
}
