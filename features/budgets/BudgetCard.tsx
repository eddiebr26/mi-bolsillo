import { AppCard } from "@/components/ui/AppCard";
import { Badge } from "@/components/ui/Badge";

export function BudgetCard() {
  return (
    <AppCard>

      <div className="flex items-center justify-between">

        <div>

          <Badge>
            Presupuesto
          </Badge>

          <h2 className="mt-3 text-3xl font-black">
            RD$60,000
          </h2>

          <p className="text-slate-400">
            Disponible este mes
          </p>

        </div>

        <div className="text-5xl">
          💰
        </div>

      </div>

      <div className="mt-6">

        <div className="flex justify-between text-sm">

          <span>
            Utilizado
          </span>

          <span>
            65%
          </span>

        </div>

        <div className="mt-2 h-3 rounded-full bg-white/10">

          <div
            className="h-3 w-[65%] rounded-full bg-emerald-500"
          />

        </div>

      </div>

      <p className="mt-5 text-sm text-slate-300">

        🐷 Vas muy bien. Todavía tienes dinero para terminar el mes.

      </p>

    </AppCard>
  );
}