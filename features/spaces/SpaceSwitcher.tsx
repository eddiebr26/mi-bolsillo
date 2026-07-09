"use client";

import { Check, UserPlus } from "lucide-react";
import type { Space } from "@/types/space";

interface SpaceSwitcherProps {
  spaces: Space[];
  activeSpaceId: string;
  onSelectSpace: (spaceId: string) => void;
  onInvite: () => void;
}

export function SpaceSwitcher({
  spaces,
  activeSpaceId,
  onSelectSpace,
  onInvite,
}: SpaceSwitcherProps) {
  return (
    <div className="rounded-[28px] border border-white/10 bg-slate-900/70 p-4 shadow-[0_18px_45px_rgba(0,0,0,0.25)]">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-400">Espacios compartidos</p>
          <h3 className="text-lg font-semibold text-white">Cambia de contexto</h3>
        </div>
        <button
          type="button"
          onClick={onInvite}
          className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-300"
        >
          <UserPlus size={16} />
          Invitar persona
        </button>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {spaces.map((space) => {
          const isActive = space.id === activeSpaceId;

          return (
            <button
              key={space.id}
              type="button"
              onClick={() => onSelectSpace(space.id)}
              className={`rounded-2xl border p-3 text-left transition ${
                isActive
                  ? "border-emerald-400/30 bg-emerald-500/10"
                  : "border-white/10 bg-slate-950/70 hover:border-white/20"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br text-lg">
                    {space.icon}
                  </div>
                  <div>
                    <p className="font-medium text-white">{space.name}</p>
                    <p className="text-sm text-slate-400">{space.members}</p>
                  </div>
                </div>
                {isActive ? <Check size={16} className="text-emerald-300" /> : null}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
