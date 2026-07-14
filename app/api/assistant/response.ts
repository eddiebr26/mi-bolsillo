import { NextResponse } from "next/server";

import type {
  AssistantApiResponse,
} from "./types";

import type {
  AssistantIntent,
} from "@/lib/assistant/actions";

type SuccessResponseParams = {
  answer: string;
  intent: AssistantIntent;
  toolUsed: boolean;
  toolName: string | null;
};

export function createAssistantSuccessResponse({
  answer,
  intent,
  toolUsed,
  toolName,
}: SuccessResponseParams): NextResponse<AssistantApiResponse> {
  const response: AssistantApiResponse = {
    answer,
    intent,
    tool: {
      used: toolUsed,
      name: toolName,
    },
  };

  return NextResponse.json(response);
}

export function createAssistantErrorResponse(
  error: unknown
): NextResponse {
  console.error(
    "Error procesando solicitud de Bolsi:",
    error
  );

  const message =
    error instanceof Error
      ? error.message
      : "No se pudo consultar a Bolsi.";

  return NextResponse.json(
    {
      error: message,
    },
    {
      status: getErrorStatus(error),
    }
  );
}

function getErrorStatus(
  error: unknown
): number {
  if (
    error instanceof Error &&
    "status" in error
  ) {
    const status = (
      error as Error & {
        status?: unknown;
      }
    ).status;

    if (
      typeof status === "number" &&
      status >= 400 &&
      status <= 599
    ) {
      return status;
    }
  }

  return 500;
}