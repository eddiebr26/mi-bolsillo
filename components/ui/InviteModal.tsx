"use client";

import { Copy, X } from "lucide-react";

interface InviteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function InviteModal({ isOpen, onClose }: InviteModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
      <div className="w-full max-w-md rounded-[28px] border border-white/10 bg-[#0f1729] p-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-emerald-300">Invitar persona</p>
            <h3 className="text-xl font-semibold text-white">Código de invitación</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-white/10 p-2 text-slate-300"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-5 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4">
          <p className="text-sm text-slate-300">Comparte este código con tu pareja, familia o socio.</p>
          <div className="mt-3 flex items-center justify-between rounded-2xl bg-slate-950/80 px-4 py-3">
            <span className="font-semibold tracking-[0.2em] text-white">BOLSI-2026</span>
            <button
              type="button"
              className="rounded-full bg-emerald-500/15 p-2 text-emerald-300"
              onClick={() => navigator.clipboard.writeText("BOLSI-2026")}
            >
              <Copy size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
