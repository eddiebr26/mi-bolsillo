"use client";

import { useState } from "react";
import { X } from "lucide-react";
import type { Goal } from "@/types/goal";

interface AddGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (goal: Goal) => void;
  spaceId: string;
}

export function AddGoalModal({ isOpen, onClose, onSave, spaceId }: AddGoalModalProps) {
  const [name, setName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [currentAmount, setCurrentAmount] = useState("");
  const [deadline, setDeadline] = useState("");
  const [category, setCategory] = useState("");

  if (!isOpen) return null;

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    const parsedTarget = Number(targetAmount);
    const parsedCurrent = Number(currentAmount);
    if (!name.trim() || Number.isNaN(parsedTarget) || Number.isNaN(parsedCurrent) || parsedTarget <= 0 || !deadline) return;

    const goal: Goal = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ownerId: "demo-user",
      spaceId,
      name: name.trim(),
      targetAmount: parsedTarget,
      currentAmount: parsedCurrent,
      deadline,
      category: category.trim() || "General",
    };

    onSave(goal);
    setName("");
    setTargetAmount("");
    setCurrentAmount("");
    setDeadline("");
    setCategory("");
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
      <div className="w-full max-w-lg rounded-[28px] border border-white/10 bg-[#0f1729] p-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-emerald-300">Nueva meta</p>
            <h3 className="text-xl font-semibold text-white">Crear meta de ahorro</h3>
          </div>
          <button type="button" onClick={onClose} className="rounded-full bg-white/10 p-2 text-slate-300">
            <X size={18} />
          </button>
        </div>

        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-2 text-sm text-slate-300">
            Nombre de la meta
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="rounded-2xl border border-white/10 bg-slate-900 px-3 py-3 text-white outline-none"
              placeholder="Ej. Fondo de viaje"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm text-slate-300">
              Monto objetivo
              <input
                type="number"
                min="1"
                step="0.01"
                value={targetAmount}
                onChange={(event) => setTargetAmount(event.target.value)}
                className="rounded-2xl border border-white/10 bg-slate-900 px-3 py-3 text-white outline-none"
                placeholder="0"
              />
            </label>
            <label className="flex flex-col gap-2 text-sm text-slate-300">
              Monto actual
              <input
                type="number"
                min="0"
                step="0.01"
                value={currentAmount}
                onChange={(event) => setCurrentAmount(event.target.value)}
                className="rounded-2xl border border-white/10 bg-slate-900 px-3 py-3 text-white outline-none"
                placeholder="0"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm text-slate-300">
              Fecha límite
              <input
                type="date"
                value={deadline}
                onChange={(event) => setDeadline(event.target.value)}
                className="rounded-2xl border border-white/10 bg-slate-900 px-3 py-3 text-white outline-none"
              />
            </label>
            <label className="flex flex-col gap-2 text-sm text-slate-300">
              Categoría
              <input
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="rounded-2xl border border-white/10 bg-slate-900 px-3 py-3 text-white outline-none"
                placeholder="Ej. Viajes"
              />
            </label>
          </div>

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="rounded-2xl border border-white/10 px-4 py-3 text-sm font-medium text-slate-300">
              Cancelar
            </button>
            <button type="submit" className="rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950">
              Guardar meta
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
