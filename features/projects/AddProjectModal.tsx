"use client";

import { useState } from "react";
import { X } from "lucide-react";
import type { Project, ProjectStatus } from "@/types/project";

interface AddProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (project: Project) => void;
  spaceId: string;
}

export function AddProjectModal({ isOpen, onClose, onSave, spaceId }: AddProjectModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [budget, setBudget] = useState("");
  const [income, setIncome] = useState("");
  const [expenses, setExpenses] = useState("");
  const [status, setStatus] = useState<ProjectStatus>("active");

  if (!isOpen) return null;

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    const parsedBudget = Number(budget);
    const parsedIncome = Number(income);
    const parsedExpenses = Number(expenses);

    if (!name.trim() || Number.isNaN(parsedBudget) || Number.isNaN(parsedIncome) || Number.isNaN(parsedExpenses)) return;

    const project: Project = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ownerId: "demo-user",
      spaceId,
      name: name.trim(),
      description: description.trim(),
      budget: parsedBudget,
      income: parsedIncome,
      expenses: parsedExpenses,
      status,
    };

    onSave(project);
    setName("");
    setDescription("");
    setBudget("");
    setIncome("");
    setExpenses("");
    setStatus("active");
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
      <div className="w-full max-w-lg rounded-[28px] border border-white/10 bg-[#0f1729] p-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-emerald-300">Nuevo proyecto</p>
            <h3 className="text-xl font-semibold text-white">Crear proyecto</h3>
          </div>
          <button type="button" onClick={onClose} className="rounded-full bg-white/10 p-2 text-slate-300">
            <X size={18} />
          </button>
        </div>

        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-2 text-sm text-slate-300">
            Nombre
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="rounded-2xl border border-white/10 bg-slate-900 px-3 py-3 text-white outline-none"
              placeholder="Ej. Campaña de verano"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-slate-300">
            Descripción
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="min-h-24 rounded-2xl border border-white/10 bg-slate-900 px-3 py-3 text-white outline-none"
              placeholder="Qué quieres lograr"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm text-slate-300">
              Presupuesto
              <input
                type="number"
                min="1"
                step="0.01"
                value={budget}
                onChange={(event) => setBudget(event.target.value)}
                className="rounded-2xl border border-white/10 bg-slate-900 px-3 py-3 text-white outline-none"
                placeholder="0"
              />
            </label>
            <label className="flex flex-col gap-2 text-sm text-slate-300">
              Ingresos esperados
              <input
                type="number"
                min="0"
                step="0.01"
                value={income}
                onChange={(event) => setIncome(event.target.value)}
                className="rounded-2xl border border-white/10 bg-slate-900 px-3 py-3 text-white outline-none"
                placeholder="0"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm text-slate-300">
              Gastos estimados
              <input
                type="number"
                min="0"
                step="0.01"
                value={expenses}
                onChange={(event) => setExpenses(event.target.value)}
                className="rounded-2xl border border-white/10 bg-slate-900 px-3 py-3 text-white outline-none"
                placeholder="0"
              />
            </label>
            <label className="flex flex-col gap-2 text-sm text-slate-300">
              Estado
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value as ProjectStatus)}
                className="rounded-2xl border border-white/10 bg-slate-900 px-3 py-3 text-white outline-none"
              >
                <option value="active">Activo</option>
                <option value="paused">Pausado</option>
                <option value="completed">Completado</option>
              </select>
            </label>
          </div>

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="rounded-2xl border border-white/10 px-4 py-3 text-sm font-medium text-slate-300">
              Cancelar
            </button>
            <button type="submit" className="rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950">
              Guardar proyecto
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
