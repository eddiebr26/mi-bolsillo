"use client";

import { useState } from "react";
import {
  Bot,
  Send,
  Sparkles,
  UserRound,
  WalletCards,
} from "lucide-react";

import { AppCard } from "@/components/ui/AppCard";
import { Badge } from "@/components/ui/Badge";
import { useData } from "@/hooks/useData";
import { useStatistics } from "@/hooks/useStatistics";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

type AssistantResponse = {
  answer?: string;
  error?: string;
};

const currencyFormatter = new Intl.NumberFormat("es-DO", {
  style: "currency",
  currency: "DOP",
  maximumFractionDigits: 0,
});

const quickQuestions = [
  "¿Cuánto puedo gastar esta semana?",
  "¿Qué deuda debería pagar primero?",
  "¿Cómo están mis finanzas?",
  "¿Puedo ahorrar más este mes?",
];

export default function AssistantPage() {
  const { loading } = useData();
  const stats = useStatistics();

  const [question, setQuestion] = useState("");
  const [isSending, setIsSending] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hola, soy Bolsi. Puedo analizar tus ingresos, gastos, deudas, presupuestos y metas.",
    },
  ]);

  async function submitQuestion(value?: string) {
    const text = (value ?? question).trim();

    if (!text || isSending) return;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
    };

    setMessages((current) => [...current, userMessage]);
    setQuestion("");
    setIsSending(true);

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
  question: text,
  history: messages.slice(-10),
  context: {
            balance: stats.balance,
            income: stats.income,
            expenses: stats.expenses,
            savingsRate: stats.savingsRate,
            debtsToPay: stats.debtsToPay,
            debtsToReceive: stats.debtsToReceive,
            goalsProgress: stats.goalsProgress,
            budgetsTotal: stats.budgetsTotal,
            budgetsSpent: stats.budgetsSpent,
            score: stats.score,
          },
        }),
      });

      const data = (await response.json()) as AssistantResponse;

      if (!response.ok) {
        throw new Error(
          data.error || "No se pudo consultar a Bolsi."
        );
      }

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content:
          data.answer ||
          "No pude generar una respuesta en este momento.",
      };

      setMessages((current) => [
        ...current,
        assistantMessage,
      ]);
    } catch (error) {
      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content:
          error instanceof Error
            ? error.message
            : "Ocurrió un error consultando a Bolsi.",
      };

      setMessages((current) => [
        ...current,
        assistantMessage,
      ]);
    } finally {
      setIsSending(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#07111f] text-white">
        Preparando a Bolsi...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#07111f] px-4 py-8 text-white">
      <section className="mx-auto max-w-5xl">
        <Badge>Asistente financiero</Badge>

        <div className="mt-4">
          <h1 className="text-4xl font-black">
            Habla con Bolsi
          </h1>

          <p className="mt-2 text-slate-400">
            Respuestas basadas en los datos reales de Mi
            Bolsillo.
          </p>
        </div>

        <section className="mt-8 grid gap-6 lg:grid-cols-[1fr_300px]">
          <AppCard className="flex min-h-[650px] flex-col">
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <div className="rounded-2xl bg-emerald-500/15 p-3 text-emerald-300">
                <Bot size={22} />
              </div>

              <div>
                <p className="font-black">Bolsi</p>

                <p className="text-sm text-slate-500">
                  Asistente financiero inteligente
                </p>
              </div>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto py-6">
              {messages.map((message) => (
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
                      <Sparkles size={16} />
                    </div>
                  ) : null}

                  <div
                    className={`max-w-[85%] whitespace-pre-wrap rounded-3xl px-4 py-3 text-sm leading-6 ${
                      message.role === "user"
                        ? "bg-emerald-500 text-slate-950"
                        : "border border-white/10 bg-slate-950/70 text-slate-300"
                    }`}
                  >
                    {message.content}
                  </div>

                  {message.role === "user" ? (
                    <div className="mt-1 h-fit rounded-xl bg-white/10 p-2 text-slate-300">
                      <UserRound size={16} />
                    </div>
                  ) : null}
                </div>
              ))}

              {isSending ? (
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-emerald-500/15 p-2 text-emerald-300">
                    <Sparkles size={16} />
                  </div>

                  <div className="rounded-3xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-slate-400">
                    Bolsi está analizando tus finanzas...
                  </div>
                </div>
              ) : null}
            </div>

            <div className="flex gap-3 border-t border-white/10 pt-4">
              <input
                value={question}
                onChange={(event) =>
                  setQuestion(event.target.value)
                }
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey
                  ) {
                    event.preventDefault();
                    void submitQuestion();
                  }
                }}
                disabled={isSending}
                placeholder="Pregúntale algo a Bolsi..."
                className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none disabled:opacity-50"
              />

              <button
                type="button"
                onClick={() => void submitQuestion()}
                disabled={isSending || !question.trim()}
                className="rounded-2xl bg-emerald-500 p-3 text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send size={20} />
              </button>
            </div>
          </AppCard>

          <div className="space-y-6">
            <AppCard>
              <div className="flex items-center gap-3">
                <WalletCards
                  size={20}
                  className="text-emerald-300"
                />

                <h2 className="font-black">
                  Resumen actual
                </h2>
              </div>

              <div className="mt-5 space-y-4">
                <Metric
                  label="Balance"
                  value={currencyFormatter.format(
                    stats.balance
                  )}
                />

                <Metric
                  label="Tasa de ahorro"
                  value={`${stats.savingsRate}%`}
                />

                <Metric
                  label="Deudas"
                  value={currencyFormatter.format(
                    stats.debtsToPay
                  )}
                />

                <Metric
                  label="Score"
                  value={`${stats.score}/1000`}
                />
              </div>
            </AppCard>

            <AppCard>
              <p className="font-black">
                Preguntas rápidas
              </p>

              <div className="mt-4 space-y-2">
                {quickQuestions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    disabled={isSending}
                    onClick={() =>
                      void submitQuestion(item)
                    }
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/60 p-3 text-left text-sm text-slate-300 transition hover:border-emerald-400/30 disabled:opacity-40"
                  >
                    {item}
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

      <span className="font-black text-white">
        {value}
      </span>
    </div>
  );
}