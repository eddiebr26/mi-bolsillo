"use client";

import { useMemo, useState } from "react";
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
  const { loading, debts, budgets, goals } = useData();
  const stats = useStatistics();

  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hola, soy Bolsi. Puedo analizar tus ingresos, gastos, deudas, presupuestos y metas.",
    },
  ]);

  const financialContext = useMemo(() => {
    const pendingDebts = debts
      .filter(
        (debt) =>
          debt.kind === "i_owe" &&
          debt.status === "pending"
      )
      .map((debt) => ({
        ...debt,
        remaining: Math.max(
          debt.amount - debt.paidAmount,
          0
        ),
      }))
      .sort((a, b) => {
        const firstDate = new Date(
          `${a.dueDate}T00:00:00`
        ).getTime();

        const secondDate = new Date(
          `${b.dueDate}T00:00:00`
        ).getTime();

        return firstDate - secondDate;
      });

    const exceededBudgets = budgets.filter(
      (budget) =>
        budget.amount > 0 &&
        budget.spent >= budget.amount
    );

    const nearLimitBudgets = budgets.filter((budget) => {
      if (budget.amount <= 0) return false;

      const usage = budget.spent / budget.amount;

      return usage >= 0.8 && usage < 1;
    });

    const closestGoal = goals
      .filter(
        (goal) =>
          goal.targetAmount > 0 &&
          goal.currentAmount < goal.targetAmount
      )
      .map((goal) => ({
        ...goal,
        progress:
          (goal.currentAmount / goal.targetAmount) * 100,
      }))
      .sort((a, b) => b.progress - a.progress)[0];

    return {
      pendingDebts,
      exceededBudgets,
      nearLimitBudgets,
      closestGoal,
    };
  }, [debts, budgets, goals]);

  function generateAnswer(input: string) {
    const normalized = input.trim().toLowerCase();

    if (!normalized) {
      return "Escribe una pregunta para analizar tus finanzas.";
    }

    if (
      normalized.includes("cuánto puedo gastar") ||
      normalized.includes("cuanto puedo gastar") ||
      normalized.includes("gastar esta semana")
    ) {
      const availableMonthly = Math.max(
        stats.balance - stats.debtsToPay,
        0
      );

      const weeklyAmount = availableMonthly / 4;

      if (availableMonthly <= 0) {
        return `Ahora mismo no tienes dinero libre después de considerar tus gastos y deudas. Tu balance es ${currencyFormatter.format(
          stats.balance
        )} y tienes ${currencyFormatter.format(
          stats.debtsToPay
        )} pendiente por pagar.`;
      }

      return `Tomando tu balance actual y tus deudas pendientes, podrías limitar tus gastos semanales a aproximadamente ${currencyFormatter.format(
        weeklyAmount
      )}. Este cálculo es conservador y no incluye gastos futuros todavía no registrados.`;
    }

    if (
      normalized.includes("qué deuda") ||
      normalized.includes("que deuda") ||
      normalized.includes("deuda pago primero") ||
      normalized.includes("pagar primero")
    ) {
      const firstDebt =
        financialContext.pendingDebts[0];

      if (!firstDebt) {
        return "No tienes deudas pendientes registradas.";
      }

      return `La primera deuda que deberías atender es ${firstDebt.person}, con ${currencyFormatter.format(
        firstDebt.remaining
      )} pendiente y fecha de vencimiento ${firstDebt.dueDate}. Estoy priorizando la deuda con vencimiento más cercano.`;
    }

    if (
      normalized.includes("cómo están mis finanzas") ||
      normalized.includes("como estan mis finanzas") ||
      normalized.includes("estado financiero") ||
      normalized.includes("resumen")
    ) {
      const status =
        stats.balance >= 0
          ? "positivo"
          : "negativo";

      return `Tu balance es ${status}: ${currencyFormatter.format(
        stats.balance
      )}. Has registrado ${currencyFormatter.format(
        stats.income
      )} en ingresos y ${currencyFormatter.format(
        stats.expenses
      )} en gastos. Tu tasa de ahorro es ${stats.savingsRate}% y tu score financiero es ${stats.score} de 1000.`;
    }

    if (
      normalized.includes("ahorrar más") ||
      normalized.includes("ahorrar mas") ||
      normalized.includes("cómo ahorro") ||
      normalized.includes("como ahorro")
    ) {
      if (
        financialContext.exceededBudgets.length > 0
      ) {
        const names =
          financialContext.exceededBudgets
            .slice(0, 3)
            .map((budget) => budget.name)
            .join(", ");

        return `Empieza reduciendo gastos en estos presupuestos excedidos: ${names}. Tu tasa de ahorro actual es ${stats.savingsRate}%.`;
      }

      if (
        financialContext.nearLimitBudgets.length > 0
      ) {
        const names =
          financialContext.nearLimitBudgets
            .slice(0, 3)
            .map((budget) => budget.name)
            .join(", ");

        return `Vigila estos presupuestos porque están cerca del límite: ${names}. Evitar nuevos gastos allí puede ayudarte a ahorrar más.`;
      }

      return `Tu tasa de ahorro actual es ${stats.savingsRate}%. Para mejorarla, intenta separar al menos el 20% de cada ingreso antes de gastar.`;
    }

    if (
      normalized.includes("meta") ||
      normalized.includes("objetivo")
    ) {
      const goal = financialContext.closestGoal;

      if (!goal) {
        return "No tienes metas pendientes registradas.";
      }

      const remaining = Math.max(
        goal.targetAmount - goal.currentAmount,
        0
      );

      return `Tu meta más avanzada es ${goal.name}, con ${Math.round(
        goal.progress
      )}% completado. Te faltan ${currencyFormatter.format(
        remaining
      )} para alcanzarla.`;
    }

    if (
      normalized.includes("presupuesto") ||
      normalized.includes("pasé del límite") ||
      normalized.includes("pase del limite")
    ) {
      if (
        financialContext.exceededBudgets.length === 0 &&
        financialContext.nearLimitBudgets.length === 0
      ) {
        return "No detecté presupuestos excedidos ni cerca del límite.";
      }

      const exceeded =
        financialContext.exceededBudgets.length;

      const near =
        financialContext.nearLimitBudgets.length;

      return `Tienes ${exceeded} presupuesto(s) excedido(s) y ${near} cerca del límite. Revisa primero los excedidos para evitar aumentar el déficit.`;
    }

    return `Actualmente tienes un balance de ${currencyFormatter.format(
      stats.balance
    )}, una tasa de ahorro de ${stats.savingsRate}% y ${currencyFormatter.format(
      stats.debtsToPay
    )} pendiente en deudas. Puedes preguntarme cuánto gastar, qué deuda pagar, cómo ahorrar o cómo avanzan tus metas.`;
  }

  function submitQuestion(value?: string) {
    const text = (value ?? question).trim();

    if (!text) return;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
    };

    const assistantMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: generateAnswer(text),
    };

    setMessages((current) => [
      ...current,
      userMessage,
      assistantMessage,
    ]);

    setQuestion("");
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
                    <div className="mt-1 rounded-xl bg-emerald-500/15 p-2 text-emerald-300">
                      <Sparkles size={16} />
                    </div>
                  ) : null}

                  <div
                    className={`max-w-[85%] rounded-3xl px-4 py-3 text-sm leading-6 ${
                      message.role === "user"
                        ? "bg-emerald-500 text-slate-950"
                        : "border border-white/10 bg-slate-950/70 text-slate-300"
                    }`}
                  >
                    {message.content}
                  </div>

                  {message.role === "user" ? (
                    <div className="mt-1 rounded-xl bg-white/10 p-2 text-slate-300">
                      <UserRound size={16} />
                    </div>
                  ) : null}
                </div>
              ))}
            </div>

            <div className="flex gap-3 border-t border-white/10 pt-4">
              <input
                value={question}
                onChange={(event) =>
                  setQuestion(event.target.value)
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    submitQuestion();
                  }
                }}
                placeholder="Pregúntale algo a Bolsi..."
                className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none"
              />

              <button
                type="button"
                onClick={() => submitQuestion()}
                className="rounded-2xl bg-emerald-500 p-3 text-slate-950"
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
                    onClick={() => submitQuestion(item)}
                    className="w-full rounded-2xl border border-white/10 bg-slate-950/60 p-3 text-left text-sm text-slate-300 transition hover:border-emerald-400/30"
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