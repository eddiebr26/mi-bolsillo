import type {
  AssistantToolName,
  MovementSearchFilters,
} from "@/services/assistantTools";

export type AssistantToolCall = {
  name: AssistantToolName;
  input: MovementSearchFilters;
};

export type AssistantToolPlan = {
  needsTool: boolean;
  toolCall: AssistantToolCall | null;
  reason: string;
};

export type AssistantToolExecution = {
  name: AssistantToolName;
  input: MovementSearchFilters;
  result: unknown;
};

const toolNames: AssistantToolName[] = [
  "get_financial_summary",
  "get_movements",
  "search_movements",
  "get_debts",
  "get_goals",
  "get_budgets",
  "get_projects",
  "get_spaces",
];

export function isAssistantToolName(
  value: unknown
): value is AssistantToolName {
  return (
    typeof value === "string" &&
    toolNames.includes(value as AssistantToolName)
  );
}

export function sanitizeMovementSearchFilters(
  value: unknown
): MovementSearchFilters {
  if (!value || typeof value !== "object") {
    return {};
  }

  const input = value as Record<string, unknown>;
  const filters: MovementSearchFilters = {};

  if (
    input.type === "income" ||
    input.type === "expense"
  ) {
    filters.type = input.type;
  }

  if (
    typeof input.category === "string" &&
    input.category.trim()
  ) {
    filters.category = input.category.trim();
  }

  if (
    typeof input.title === "string" &&
    input.title.trim()
  ) {
    filters.title = input.title.trim();
  }

  if (
    typeof input.dateFrom === "string" &&
    isDateKey(input.dateFrom)
  ) {
    filters.dateFrom = input.dateFrom;
  }

  if (
    typeof input.dateTo === "string" &&
    isDateKey(input.dateTo)
  ) {
    filters.dateTo = input.dateTo;
  }

  const minimumAmount = Number(input.minimumAmount);

  if (
    Number.isFinite(minimumAmount) &&
    minimumAmount >= 0
  ) {
    filters.minimumAmount = minimumAmount;
  }

  const maximumAmount = Number(input.maximumAmount);

  if (
    Number.isFinite(maximumAmount) &&
    maximumAmount >= 0
  ) {
    filters.maximumAmount = maximumAmount;
  }

  return filters;
}

export function parseAssistantToolPlan(
  value: unknown
): AssistantToolPlan {
  if (!value || typeof value !== "object") {
    return createEmptyToolPlan(
      "Gemini no devolvió un plan válido."
    );
  }

  const data = value as Record<string, unknown>;

  const needsTool = data.needsTool === true;

  const reason =
    typeof data.reason === "string"
      ? data.reason.trim()
      : "";

  if (!needsTool) {
    return {
      needsTool: false,
      toolCall: null,
      reason:
        reason ||
        "La consulta no necesita datos adicionales.",
    };
  }

  const rawToolCall = data.toolCall;

  if (
    !rawToolCall ||
    typeof rawToolCall !== "object"
  ) {
    return createEmptyToolPlan(
      "No se recibió una herramienta válida."
    );
  }

  const toolCall = rawToolCall as Record<
    string,
    unknown
  >;

  if (!isAssistantToolName(toolCall.name)) {
    return createEmptyToolPlan(
      "La herramienta solicitada no está disponible."
    );
  }

  return {
    needsTool: true,
    toolCall: {
      name: toolCall.name,
      input: sanitizeMovementSearchFilters(
        toolCall.input
      ),
    },
    reason:
      reason ||
      "Bolsi necesita consultar información financiera.",
  };
}

export function createEmptyToolPlan(
  reason = "No se necesita usar una herramienta."
): AssistantToolPlan {
  return {
    needsTool: false,
    toolCall: null,
    reason,
  };
}

function isDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00`);

  return !Number.isNaN(date.getTime());
}