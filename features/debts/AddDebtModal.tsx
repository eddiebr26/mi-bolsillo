"use client";

import { useState } from "react";
import { X } from "lucide-react";
import type { Debt, DebtKind } from "@/types/debt";

interface AddDebtModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (debt: Debt) => void;
  spaceId: string;
}

export function AddDebtModal({ isOpen, onClose, onSave, spaceId }: AddDebtModalProps) {
  const [kind, setKind] = useState<DebtKind>("i_owe");
  const [person, setPerson] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [note, setNote] = useState("");

  if (!isOpen) return null;

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    const parsedAmount = Number(amount);
    if (!person.trim() || Number.isNaN(parsedAmount) || parsedAmount <= 0 || !dueDate) return;

    const debt: Debt = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ownerId: "demo-user",
      spaceId,
      kind,
      person: person.trim(),
      amount: parsedAmount,
      paidAmount: 0,
      dueDate,
      note: note.trim(),
      status: "pending",
    };

    onSave(debt);
    setKind("i_owe");
    setPerson("");
    setAmount("");
    setDueDate("");
    setNote("");
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
      <div className="w-full max-w-lg rounded-[28px] border border-white/10 bg-[#0f1729] p-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-emerald-300">Nueva deuda</p>
            <h3 className="text-xl font-semibold text-white">Registrar saldo pendiente</h3>
          </div>
          <button type="button" onClick={onClose} className="rounded-full bg-white/10 p-2 text-slate-300">
            <X size={18} />
          </button>
        </div>

        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-2 text-sm text-slate-300">
            Tipo de deuda
            <select
              value={kind}
              onChange={(event) => setKind(event.target.value as DebtKind)}
              className="rounded-2xl border border-white/10 bg-slate-900 px-3 py-3 text-white outline-none"
            >
              <option value="i_owe">Yo debo</option>
              <option value="they_owe_me">Me deben</option>
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm text-slate-300">
            Persona
            <input
              value={person}
              onChange={(event) => setPerson(event.target.value)}
              className="rounded-2xl border border-white/10 bg-slate-900 px-3 py-3 text-white outline-none"
              placeholder="Nombre"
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
              className="rounded-2xl border border-white/10 bg-slate-900 px-3 py-3 text-white outline-none"
              placeholder="0"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-slate-300">
            Fecha de vencimiento
            <input
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              className="rounded-2xl border border-white/10 bg-slate-900 px-3 py-3 text-white outline-none"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-slate-300">
            Nota
            <textarea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              className="min-h-24 rounded-2xl border border-white/10 bg-slate-900 px-3 py-3 text-white outline-none"
              placeholder="Describe la deuda"
            />
          </label>

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="rounded-2xl border border-white/10 px-4 py-3 text-sm font-medium text-slate-300">
              Cancelar
            </button>
            <button type="submit" className="rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950">
              Guardar deuda
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
