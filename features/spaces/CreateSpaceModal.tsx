"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { Space, SpaceType } from "@/types/space";

type CreateSpaceModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (space: Space) => Promise<void>;
  ownerId: string;
};

export function CreateSpaceModal({
  isOpen,
  onClose,
  onSave,
  ownerId,
}: CreateSpaceModalProps) {
  const [name, setName] = useState("");
  const [type, setType] = useState<SpaceType>("personal");
  const [icon, setIcon] = useState("👤");
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  async function handleSave() {
    if (!name.trim()) return;

    setIsSaving(true);

    const now = new Date().toISOString();

    await onSave({
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
      ownerId,
      name: name.trim(),
      type,
      members: "Solo tú",
      color: "emerald",
      icon,
    });

    setName("");
    setType("personal");
    setIcon("👤");
    setIsSaving(false);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-[32px] border border-white/10 bg-slate-950 p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-black text-white">Crear espacio</h2>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-white/10 p-2 text-slate-300"
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid gap-4">
          <input
            className="input"
            placeholder="Nombre del espacio"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />

          <select
            className="input"
            value={type}
            onChange={(event) => setType(event.target.value as SpaceType)}
          >
            <option value="personal">Personal</option>
            <option value="couple">Pareja</option>
            <option value="family">Familia</option>
            <option value="business">Negocio</option>
          </select>

          <select
            className="input"
            value={icon}
            onChange={(event) => setIcon(event.target.value)}
          >
            <option value="👤">👤 Personal</option>
            <option value="❤️">❤️ Pareja</option>
            <option value="🏠">🏠 Casa</option>
            <option value="💼">💼 Negocio</option>
            <option value="🔥">🔥 Proyecto</option>
          </select>
        </div>

        <Button className="mt-5 w-full" onClick={handleSave} disabled={isSaving}>
          {isSaving ? "Guardando..." : "Guardar espacio"}
        </Button>
      </div>
    </div>
  );
}