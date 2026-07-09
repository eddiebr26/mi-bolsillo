import { AppCard } from "@/components/ui/AppCard";
import { Badge } from "@/components/ui/Badge";

export function HeroCard() {
  return (
    <AppCard className="bg-gradient-to-br from-emerald-500 to-emerald-700 text-white">

      <Badge>
        Mi Bolsillo
      </Badge>

      <h2 className="mt-4 text-3xl font-black">
        Buenos días, Edili 👋
      </h2>

      <p className="mt-2 opacity-80">
        Hoy tu dinero está organizado.
      </p>

      <div className="mt-8">

        <p className="text-sm opacity-80">
          Disponible
        </p>

        <h1 className="text-5xl font-black">
          RD$58,200
        </h1>

        <p className="mt-2">
          ↑ RD$3,450 este mes
        </p>

      </div>

      <div className="mt-8 rounded-2xl bg-white/15 p-4">

        🐷 Bolsi

        <p className="mt-2 text-sm">

          Hoy tu bolsillo amaneció de buen humor 😎

        </p>

      </div>

    </AppCard>
  );
}