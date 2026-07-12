"use client";

import { Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/Badge";

import { AssistantChat } from "./AssistantChat";
import { AssistantSidebar } from "./AssistantSidebar";
import { useAssistant } from "./hooks/useAssistant";

const quickQuestions = [
  "¿Cómo están mis finanzas?",
  "¿Cuánto puedo gastar esta semana?",
  "¿Qué deuda debería pagar primero?",
  "Registra un gasto de RD$850 en gasolina para hoy.",
];

export default function AssistantPage() {
  const assistant = useAssistant();

  if (assistant.loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#07111f] text-white">
        Preparando a Bolsi...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-8 text-white">
      <section className="mx-auto max-w-7xl">
        <Badge>Asistente financiero</Badge>

        <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="text-4xl font-black">
              Habla con Bolsi
            </h1>

            <p className="mt-2 text-slate-400">
              Tu compañero financiero inteligente.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              void assistant.clearHistory()
            }
            disabled={
              assistant.isSending ||
              assistant.messages.length <= 1 ||
              !assistant.user
            }
            className="flex items-center gap-2 rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-300 disabled:opacity-40"
          >
            <Trash2 size={17} />
            Borrar conversación
          </button>
        </div>

        <section className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
          <AssistantChat
            messages={assistant.messages}
            question={assistant.question}
            isSending={assistant.isSending}
            pendingIntent={assistant.pendingIntent}
            hasUser={!!assistant.user}
            onQuestionChange={
              assistant.setQuestion
            }
            onSubmit={
              assistant.submitQuestion
            }
            onConfirm={
              assistant.confirmPendingAction
            }
            onCancel={
              assistant.cancelPendingAction
            }
          />

          <AssistantSidebar
            balance={assistant.stats.balance}
            savingsRate={
              assistant.stats.savingsRate
            }
            debtsToPay={
              assistant.stats.debtsToPay
            }
            score={assistant.stats.score}
            isSending={assistant.isSending}
            hasUser={!!assistant.user}
            quickQuestions={quickQuestions}
            onSubmit={
              assistant.submitQuestion
            }
          />
        </section>
      </section>
    </main>
  );
}