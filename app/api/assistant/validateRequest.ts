import { MAX_HISTORY_MESSAGES } from "./constants";

import type {
  AssistantRequest,
  ChatMessage,
  FinancialContext,
} from "./types";

export type ValidatedAssistantRequest = {
  question: string;
  context: FinancialContext;
  history: ChatMessage[];
};

export function validateAssistantRequest(
  body: AssistantRequest
): ValidatedAssistantRequest {
  const question = body.question?.trim();

  if (!question) {
    throw new RequestValidationError(
      "Escribe una pregunta para Bolsi.",
      400
    );
  }

  if (!body.context) {
    throw new RequestValidationError(
      "No se recibió el contexto financiero.",
      400
    );
  }

  return {
    question,
    context: body.context,
    history: sanitizeHistory(body.history),
  };
}

export class RequestValidationError extends Error {
  status: number;

  constructor(
    message: string,
    status = 400
  ) {
    super(message);
    this.name = "RequestValidationError";
    this.status = status;
  }
}

function sanitizeHistory(
  value: unknown
): ChatMessage[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter(
      (
        item
      ): item is ChatMessage => {
        if (
          !item ||
          typeof item !== "object"
        ) {
          return false;
        }

        const message =
          item as Record<string, unknown>;

        return (
          (message.role === "user" ||
            message.role === "assistant") &&
          typeof message.content === "string" &&
          message.content.trim().length > 0
        );
      }
    )
    .slice(-MAX_HISTORY_MESSAGES)
    .map((message) => ({
      role: message.role,
      content: message.content.trim(),
    }));
}