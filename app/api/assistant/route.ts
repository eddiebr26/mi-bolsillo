import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

import type {
  AssistantAction,
  AssistantIntent,
} from "@/lib/assistant/actions";

type FinancialContext = {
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

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type AssistantRequest = {
  question?: string;
  context?: FinancialContext;
  history?: ChatMessage[];
};

type GeminiResult = {
  answer: string;
  action: AssistantAction;
  confidence: number;
  requiresConfirmation: boolean;
  confirmationMessage: string;
  data: Record<string, unknown>;
};

const responseSchema = {
  type: "object",
  properties: {
    answer: {
      type: "string",
    },
    action: {
      type: "string",
      enum: [
        "none",
        "create_debt",
        "create_goal",
        "create_budget",
        "create_income",
        "create_expense",
      ],
    },
    confidence: {
      type: "number",
    },
    requiresConfirmation: {
      type: "boolean",
    },
    confirmationMessage: {
      type: "string",
    },
    data: {
      type: "object",
      properties: {
        person: { type: "string" },
        amount: { type: "number" },
        dueDate: { type: "string" },
        note: { type: "string" },

        name: { type: "string" },
        category: { type: "string" },
        targetAmount: { type: "number" },
        deadline: { type: "string" },

        month: { type: "string" },
        title: { type: "string" },
        date: { type: "string" },
      },
    },
  },
  required: [
    "answer",
    "action",
    "confidence",
    "requiresConfirmation",
    "confirmationMessage",
    "data",
  ],
};

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY no está configurada en .env.local.",
        },
        { status: 500 }
      );
    }

    const body = (await request.json()) as AssistantRequest;

    const question = body.question?.trim();
    const context = body.context;

    const history = Array.isArray(body.history)
      ? body.history.slice(-10)
      : [];

    if (!question) {
      return NextResponse.json(
        {
          error: "Escribe una pregunta para Bolsi.",
        },
        { status: 400 }
      );
    }

    if (!context) {
      return NextResponse.json(
        {
          error:
            "No se recibió el contexto financiero.",
        },
        { status: 400 }
      );
    }

    const conversation = history
      .filter(
        (message) =>
          message &&
          typeof message.content === "string" &&
          (message.role === "user" ||
            message.role === "assistant")
      )
      .map(
        (message) =>
          `${
            message.role === "user"
              ? "Usuario"
              : "Bolsi"
          }: ${message.content}`
      )
      .join("\n");

    const prompt = `
Eres Bolsi, el compañero financiero de Mi Bolsillo.

Responde en español claro, breve, cercano y con humor dominicano sutil.

Puedes usar máximo 2 emojis.
Puedes usar máximo un sticker escrito entre asteriscos.
No exageres.
No inventes datos.

También debes detectar si el usuario quiere ejecutar una acción financiera.

ACCIONES DISPONIBLES:

1. create_debt
Cuando el usuario quiere registrar una deuda.

Datos posibles:
- person
- amount
- dueDate en formato YYYY-MM-DD
- note

2. create_goal
Cuando el usuario quiere crear una meta.

Datos posibles:
- name
- targetAmount
- deadline en formato YYYY-MM-DD
- category

3. create_budget
Cuando el usuario quiere crear un presupuesto.

Datos posibles:
- name
- amount
- month en formato YYYY-MM
- category

4. create_income
Cuando el usuario quiere registrar un ingreso.

Datos posibles:
- title
- amount
- date en formato YYYY-MM-DD
- category

5. create_expense
Cuando el usuario quiere registrar un gasto.

Datos posibles:
- title
- amount
- date en formato YYYY-MM-DD
- category

6. none
Cuando el usuario solo hace una pregunta o no quiere crear nada.

REGLAS DE ACCIONES:

- Nunca ejecutes la acción directamente.
- Si detectas una acción, requiresConfirmation debe ser true.
- confirmationMessage debe resumir exactamente lo que se va a crear.
- Si faltan datos importantes, action debe ser none y debes pedirlos.
- confidence debe estar entre 0 y 1.
- Usa la fecha actual como referencia solo cuando sea razonable.
- No inventes nombres, montos ni fechas.
- Para consultas normales, action debe ser none.

DATOS FINANCIEROS:

Balance: RD$${context.balance}
Ingresos: RD$${context.income}
Gastos: RD$${context.expenses}
Tasa de ahorro: ${context.savingsRate}%
Deudas por pagar: RD$${context.debtsToPay}
Dinero por cobrar: RD$${context.debtsToReceive}
Progreso de metas: ${context.goalsProgress}%
Presupuesto total: RD$${context.budgetsTotal}
Presupuesto usado: RD$${context.budgetsSpent}
Score: ${context.score}/1000

HISTORIAL:

${conversation || "No hay conversación anterior."}

PREGUNTA:

${question}
    `.trim();

    const ai = new GoogleGenAI({
      apiKey,
    });

    const model =
      process.env.GEMINI_MODEL ??
      "gemini-3.5-flash";

    const interaction =
      await ai.interactions.create({
        model,
        input: prompt,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: responseSchema,
        },
      });

    const raw = interaction.output_text?.trim();

    if (!raw) {
      return NextResponse.json(
        {
          error:
            "Gemini no devolvió una respuesta.",
        },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(raw) as GeminiResult;

    const intent: AssistantIntent = {
      action: parsed.action,
      confidence: Math.max(
        0,
        Math.min(1, parsed.confidence)
      ),
      requiresConfirmation:
        parsed.requiresConfirmation,
      confirmationMessage:
        parsed.confirmationMessage,
      data: parsed.data,
    };

    return NextResponse.json({
      answer: parsed.answer,
      intent,
    });
  } catch (error) {
    console.error("Error de Bolsi:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "No se pudo consultar a Bolsi.",
      },
      { status: 500 }
    );
  }
}