import { Sparkles } from "lucide-react";
import { AppCard } from "@/components/ui/AppCard";

type BolsiCardProps = {
  message: string;
};

export function BolsiCard({ message }: BolsiCardProps) {
  return (
    <AppCard className="flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2 text-emerald-300">
          <Sparkles size={18} />
          <p className="text-sm font-bold">Bolsi</p>
        </div>

        <h3 className="mt-4 text-2xl font-black text-white">
          Tu asistente financiero
        </h3>

        <p className="mt-3 text-sm leading-6 text-slate-300">{message}</p>
      </div>

      <div className="mt-6 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-sm text-emerald-200">
        Sigue registrando tus movimientos para recibir mejores consejos.
      </div>
    </AppCard>
  );
}