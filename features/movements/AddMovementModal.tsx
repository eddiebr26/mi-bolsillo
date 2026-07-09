"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import type { Movement, MovementType } from "@/types/movement";

interface AddMovementModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (movement: Movement) => void;
  spaceId: string;
}

const categories = ["Salario", "Hogar", "Comida", "Transporte", "Entretenimiento", "Meta", "Otros"];

export function AddMovementModal({ isOpen, onClose, onSave, spaceId }: AddMovementModalProps) {
  const [type, setType] = useState<MovementType>("income");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(categories[0]);

  if (!isOpen) return null;

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    const parsedAmount = Number(amount);
    if (!title.trim() || Number.isNaN(parsedAmount) || parsedAmount <= 0) return;

    const movement: Movement = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ownerId: "demo-user",
      type,
      title: title.trim(),
      amount: parsedAmount,
      category,
      date: new Date().toISOString().slice(0, 10),
      createdBy: "Edili",
      spaceId,
    };

    onSave(movement);
    setTitle("");
    setAmount("");
    setCategory(categories[0]);
    setType("income");
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/80 p-3 sm:items-center sm:p-6">
      <div className="w-full max-w-lg rounded-[28px] border border-white/10 bg-[#0f1729] p-5 shadow-2xl sm:p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-emerald-300">Nuevo movimiento</p>
            <h3 className="text-xl font-semibold text-white">Registrar ingreso o gasto</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-white/10 p-2 text-slate-300 transition hover:bg-white/20"
          >
            <X size={18} />
          </button>
        </div>

        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm text-slate-300">
              Tipo
              <select
                value={type}
                onChange={(event) => setType(event.target.value as MovementType)}
                className="rounded-2xl border border-white/10 bg-slate-900 px-3 py-3 text-white outline-none"
              >
                <option value="income">Ingreso</option>
                <option value="expense">Gasto</option>
              </select>
            </label>

            <label className="flex flex-col gap-2 text-sm text-slate-300">
              Categoría
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="rounded-2xl border border-white/10 bg-slate-900 px-3 py-3 text-white outline-none"
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-2 text-sm text-slate-300">
            Título
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Ej. Freelance, Mercado, etc."
              className="rounded-2xl border border-white/10 bg-slate-900 px-3 py-3 text-white outline-none"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-slate-300">
            Monto
            <input
              type="number"
              min="1"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="0"
              className="rounded-2xl border border-white/10 bg-slate-900 px-3 py-3 text-white outline-none"
            />
          </label>

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-2xl border border-white/10 px-4 py-3 text-sm font-medium text-slate-300"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              <Plus size={16} />
              Guardar movimiento
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
