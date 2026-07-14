import { GoogleGenAI } from "@google/genai";

import {
  createEmptyToolPlan,
  parseAssistantToolPlan,
  type AssistantToolPlan,
} from "@/lib/assistant/tools";

type PlannerResponse = {
  needsTool?: boolean;
  reason?: string;
  toolCall?: {
    name?: string;
    input?: Record<string, unknown>;
  } | null;
};

export async function createAssistantPlan(
  apiKey: string,
  question: string
): Promise<AssistantToolPlan> {
  const normalizedQuestion = question.trim();

  if (!normalizedQuestion) {
    return createEmptyToolPlan(
      "No se recibió una pregunta válida."
    );
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    const model =
      process.env.GEMINI_MODEL ??
      "gemini-3.5-flash";

    const response = await ai.models.generateContent({
      model,
      contents: `
Eres el planificador interno de Bolsi, el asistente financiero de Mi Bolsillo.

No respondas directamente al usuario.

Tu única tarea es decidir si la pregunta requiere consultar información financiera real.

HERRAMIENTAS DISPONIBLES:

- get_financial_summary
  Úsala para preguntas generales sobre el estado financiero, balance, ingresos, gastos o salud financiera.

- get_movements
  Úsala cuando se necesiten todos los movimientos.

- search_movements
  Úsala para buscar ingresos o gastos por categoría, título, fecha o monto.

- get_debts
  Úsala para preguntas sobre deudas, pagos pendientes o dinero por cobrar.

- get_goals
  Úsala para preguntas sobre metas, ahorro objetivo o progreso.

- get_budgets
  Úsala para preguntas sobre presupuestos, límites o categorías excedidas.

- get_projects
  Úsala para preguntas sobre proyectos, ingresos, gastos o ganancias de proyectos.

- get_spaces
  Úsala para preguntas sobre espacios personales, familiares, de pareja o negocio.

REGLAS:

- Si la pregunta puede responderse sin consultar datos, usa needsTool: false.
- Usa solamente una herramienta.
- No inventes filtros.
- Las fechas deben tener formato YYYY-MM-DD.
- Para buscar gastos usa type: "expense".
- Para buscar ingresos usa type: "income".
- Devuelve exclusivamente JSON válido.

FORMATO CUANDO NECESITA HERRAMIENTA:

{
  "needsTool": true,
  "reason": "Explicación breve",
  "toolCall": {
    "name": "search_movements",
    "input": {
      "type": "expense",
      "category": "Comida",
      "dateFrom": "2026-07-01",
      "dateTo": "2026-07-31"
    }
  }
}

FORMATO CUANDO NO NECESITA HERRAMIENTA:

{
  "needsTool": false,
  "reason": "La pregunta no requiere consultar información financiera.",
  "toolCall": null
}

PREGUNTA DEL USUARIO:

${normalizedQuestion}
      `.trim(),
      config: {
        temperature: 0,
        responseMimeType: "application/json",
      },
    });

    const rawResponse = response.text?.trim();

    if (!rawResponse) {
      return createEmptyToolPlan(
        "Gemini no devolvió un plan."
      );
    }

    const parsed = JSON.parse(
      rawResponse
    ) as PlannerResponse;

    return parseAssistantToolPlan(parsed);
  } catch (error) {
    console.error(
      "Error creando el plan de Bolsi:",
      error
    );

    return createEmptyToolPlan(
      error instanceof Error
        ? error.message
        : "No se pudo crear el plan."
    );
  }
}