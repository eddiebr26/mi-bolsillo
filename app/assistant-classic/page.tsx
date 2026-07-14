"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Bot,
  Check,
  Send,
  Sparkles,
  Trash2,
  UserRound,
  X,
} from "lucide-react";

import { AppCard } from "@/components/ui/AppCard";
import { Badge } from "@/components/ui/Badge";
import { useAssistant } from "@/app/assistant/hooks/useAssistant";

const currencyFormatter = new Intl.NumberFormat("es-DO", {
  style: "currency",
  currency: "DOP",
  maximumFractionDigits: 0,
});

const quickQuestions = [
  "¿Cómo están mis finanzas?",
  "¿Cuánto puedo gastar esta semana?",
  "¿Qué deuda debería pagar primero?",
  "¿Cómo puedo ahorrar más?",
];

export default function AssistantClassicPage() {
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
      <section className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Badge>Modo clásico</Badge>

            <h1 className="mt-4 text-3xl font-black">
              Habla con Bolsi
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              Una experiencia sencilla, rápida y directa.
            </p>
          </div>

          <Link
            href="/assistant"
            className="flex items-center gap-2 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-300"
          >
            <ArrowLeft size={17} />
            Volver a Premium
          </Link>
        </div>

        <section className="mt-8 grid gap-6 lg:grid-cols-[1fr_280px]">
          <AppCard className="flex min-h-[620px] flex-col">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-emerald-500/15 p-3 text-emerald-300">
                  <Bot size={21} />
                </div>

                <div>
                  <p className="font-black">Bolsi</p>
                  <p className="text-xs text-slate-500">
                    Asistente financiero
                  </p>
                </div>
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
                aria-label="Borrar conversación"
                className="rounded-xl border border-red-400/20 bg-red-500/10 p-2 text-red-300 disabled:opacity-40"
              >
                <Trash2 size={17} />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto py-5">
              {assistant.messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${
                    message.role === "user"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >
                  {message.role === "assistant" ? (
                    <div className="mt-1 h-fit rounded-xl bg-emerald-500/15 p-2 text-emerald-300">
                      <Sparkles size={15} />
                    </div>
                  ) : null}

                  <div
                    className={`max-w-[82%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${
                      message.role === "user"
                        ? "bg-emerald-500 text-slate-950"
                        : "bg-slate-950/80 text-slate-300"
                    }`}
                  >
                    {message.content}
                  </div>

                  {message.role === "user" ? (
                    <div className="mt-1 h-fit rounded-xl bg-white/10 p-2 text-slate-300">
                      <UserRound size={15} />
                    </div>
                  ) : null}
                </div>
              ))}

              {assistant.pendingIntent ? (
                <div className="rounded-2xl border border-amber-400/20 bg-amber-500/10 p-4">
                  <p className="text-sm font-bold text-amber-300">
                    Confirmación requerida
                  </p>

                  <p className="mt-2 text-sm leading-6 text-slate-300">
                    {
                      assistant.pendingIntent
                        .confirmationMessage
                    }
                  </p>

                  <div className="mt-4 flex gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        void assistant.cancelPendingAction()
                      }
                      disabled={assistant.isSending}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-sm text-slate-300 disabled:opacity-40"
                    >
                      <X size={16} />
                      Cancelar
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        void assistant.confirmPendingAction()
                      }
                      disabled={assistant.isSending}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-3 py-2 text-sm font-bold text-slate-950 disabled:opacity-40"
                    >
                      <Check size={16} />
                      Confirmar
                    </button>
                  </div>
                </div>
              ) : null}

              {assistant.isSending ? (
                <div className="flex items-center gap-3 text-sm text-slate-400">
                  <Sparkles
                    size={16}
                    className="text-emerald-300"
                  />
                  Bolsi está revisando las cuentas...
                </div>
              ) : null}
            </div>

            <div className="flex gap-3 border-t border-white/10 pt-4">
              <input
                value={assistant.question}
                onChange={(event) =>
                  assistant.setQuestion(
                    event.target.value
                  )
                }
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey
                  ) {
                    event.preventDefault();
                    void assistant.submitQuestion();
                  }
                }}
                disabled={
                  assistant.isSending ||
                  !assistant.user
                }
                placeholder="Pregúntale algo a Bolsi..."
                className="min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none disabled:opacity-50"
              />

              <button
                type="button"
                onClick={() =>
                  void assistant.submitQuestion()
                }
                disabled={
                  assistant.isSending ||
                  !assistant.question.trim() ||
                  !assistant.user
                }
                className="rounded-xl bg-emerald-500 p-3 text-slate-950 disabled:opacity-40"
              >
                <Send size={19} />
              </button>
            </div>
          </AppCard>

          <div className="space-y-5">
            <AppCard>
              <h2 className="font-black">
                Resumen actual
              </h2>

              <div className="mt-5 space-y-4">
                <Metric
                  label="Balance"
                  value={currencyFormatter.format(
                    assistant.stats.balance
                  )}
                />

                <Metric
                  label="Ahorro"
                  value={`${assistant.stats.savingsRate}%`}
                />

                <Metric
                  label="Deudas"
                  value={currencyFormatter.format(
                    assistant.stats.debtsToPay
                  )}
                />

                <Metric
                  label="Score"
                  value={`${assistant.stats.score}/1000`}
                />
              </div>
            </AppCard>

            <AppCard>
              <h2 className="font-black">
                Preguntas rápidas
              </h2>

              <div className="mt-4 space-y-2">
                {quickQuestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    disabled={
                      assistant.isSending ||
                      !assistant.user
                    }
                    onClick={() =>
                      void assistant.submitQuestion(
                        question
                      )
                    }
                    className="w-full rounded-xl border border-white/10 bg-slate-950/60 p-3 text-left text-sm text-slate-300 disabled:opacity-40"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </AppCard>
          </div>
        </section>
      </section>
    </main>
  );
}

function Metric({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm text-slate-500">
        {label}
      </span>

      <span className="font-bold text-white">
        {value}
      </span>
    </div>
  );
}