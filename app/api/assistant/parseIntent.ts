import type {
  AssistantAction,
  AssistantIntent,
} from "@/lib/assistant/actions";

import { ALLOWED_ACTIONS } from "./constants";
import { normalizeConfidence } from "./helpers";
import type { GeminiResult } from "./types";

export type ParsedAssistantResult = {
  answer: string;
  intent: AssistantIntent;
};

export function parseAssistantResult(
  rawResponse: string
): ParsedAssistantResult {
  let parsed: GeminiResult;

  try {
    parsed = JSON.parse(rawResponse) as GeminiResult;
  } catch {
    throw new Error(
      "Bolsi devolvió una respuesta JSON inválida."
    );
  }

  const answer =
    typeof parsed.answer === "string" &&
    parsed.answer.trim()
      ? parsed.answer.trim()
      : "No pude generar una respuesta en este momento.";

  const action = isAssistantAction(
    parsed.action
  )
    ? parsed.action
    : "none";

  const data =
    parsed.data &&
    typeof parsed.data === "object" &&
    !Array.isArray(parsed.data)
      ? parsed.data
      : {};

  const requiresConfirmation =
    action !== "none" &&
    parsed.requiresConfirmation === true;

  const confirmationMessage =
    typeof parsed.confirmationMessage ===
      "string"
      ? parsed.confirmationMessage.trim()
      : "";

  const intent: AssistantIntent = {
    action,
    confidence: normalizeConfidence(
      parsed.confidence
    ),
    requiresConfirmation,
    confirmationMessage,
    data,
  };

  return {
    answer,
    intent,
  };
}

function isAssistantAction(
  value: unknown
): value is AssistantAction {
  return (
    typeof value === "string" &&
    ALLOWED_ACTIONS.includes(
      value as AssistantAction
    )
  );
}