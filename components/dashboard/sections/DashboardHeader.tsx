import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import type { Space } from "@/types/space";

type DashboardHeaderProps = {
  activeSpace?: Space;
  onAddMovement: () => void;
};

export function DashboardHeader({
  activeSpace,
  onAddMovement,
}: DashboardHeaderProps) {
  return (
    <header className="mb-6 rounded-[32px] border border-white/10 bg-slate-900/70 px-5 py-5 shadow-[0_18px_45px_rgba(0,0,0,0.25)] sm:px-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Badge>Mi Bolsillo Alpha</Badge>

          <p className="mt-3 text-sm font-medium text-emerald-300">
            Mi Bolsillo
          </p>

          <h1 className="mt-1 text-2xl font-semibold text-white sm:text-3xl">
            Hola, Edili. Tu dinero va bien.
          </h1>

          <p className="mt-2 text-sm text-slate-400 sm:text-base">
            Tu app financiera ligera, clara y lista para moverte con calma.
          </p>

          {activeSpace ? (
            <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1 text-sm text-emerald-300">
              <span className="text-base">{activeSpace.icon}</span>
              <span>{activeSpace.name}</span>
            </div>
          ) : null}
        </div>

        <button
          type="button"
          onClick={onAddMovement}
          className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-2xl text-emerald-300 transition hover:bg-emerald-500/25"
          aria-label="Agregar movimiento"
        >
          <Plus size={20} />
        </button>
      </div>
    </header>
  );
}