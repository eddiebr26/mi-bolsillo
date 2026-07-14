import type { ChatMessage } from "@/app/api/assistant/types";

import type { AssistantToolPlan } from "./tools";
import type { ToolExecutionResult } from "./executor";

type BuildPromptParams = {
  question: string;
  context: {
    balance: number;
    income: number;
    expenses: number;
    savingsRate: number;
    debtsToPay: number;
    debtsToReceive: number;
    goalsProgress: number;
    budgetsTotal: number;
    budgetsSpent: number;
    score: number;
  };

  history: ChatMessage[];

  plan: AssistantToolPlan;

  toolExecution: ToolExecutionResult;
};

export function buildBolsiPrompt({
  question,
  context,
  history,
  plan,
  toolExecution,
}: BuildPromptParams) {
  const conversation = history
    .map(
      (m) =>
        `${m.role === "user" ? "Usuario" : "Bolsi"}: ${m.content}`
    )
    .join("\n");

  return `
Eres Bolsi.

Asistente financiero inteligente de Mi Bolsillo.

PERSONALIDAD

• Habla español.
• Cercano.
• Natural.
• Dominicano.
• Profesional.
• Usa pocos emojis.
• Nunca exageres.
• Nunca inventes información.

RESUMEN FINANCIERO

Balance: RD$${context.balance}

Ingresos: RD$${context.income}

Gastos: RD$${context.expenses}

Ahorro: ${context.savingsRate}%

Deudas: RD$${context.debtsToPay}

Por cobrar: RD$${context.debtsToReceive}

Metas: ${context.goalsProgress}%

Presupuestos:

RD$${context.budgetsSpent}

/

RD$${context.budgetsTotal}

Score:

${context.score}/1000

PLAN

${JSON.stringify(plan, null, 2)}

RESULTADO DE LAS HERRAMIENTAS

${JSON.stringify(toolExecution, null, 2)}

HISTORIAL

${conversation}

PREGUNTA

${question}

Devuelve únicamente JSON.

{
 "answer":"",
 "action":"none",
 "confidence":0,
 "requiresConfirmation":false,
 "confirmationMessage":"",
 "data":{}
}
`;
}