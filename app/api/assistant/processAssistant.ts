import { NextResponse } from "next/server";

import { authenticateAssistantRequest } from "./authenticate";
import { buildAssistantPrompt } from "./buildPrompt";
import { callGemini } from "./callGemini";
import { executePlanner } from "./executePlanner";
import { parseAssistantResult } from "./parseIntent";
import { validateAssistantRequest } from "./validateRequest";

import type {
  AssistantApiResponse,
  AssistantRequest,
} from "./types";

export async function processAssistant(
  request: Request
): Promise<NextResponse> {
  try {
    const ownerId =
      await authenticateAssistantRequest(request);

    const body =
      (await request.json()) as AssistantRequest;

    const {
      question,
      context,
      history,
    } = validateAssistantRequest(body);

    const apiKey =
      process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY no está configurada en .env.local.",
        },
        { status: 500 }
      );
    }

    const {
      plan,
      toolExecution,
    } = await executePlanner({
      apiKey,
      ownerId,
      question,
    });

    const prompt = buildAssistantPrompt({
      question,
      context,
      history,
      plan,
      toolExecution,
    });

    const rawResponse =
      await callGemini({
        prompt,
        temperature: 0.4,
        responseMimeType:
          "application/json",
      });

    const result =
      parseAssistantResult(rawResponse);

    const response: AssistantApiResponse = {
      answer: result.answer,
      intent: result.intent,
      tool: {
        used: toolExecution.used,
        name: toolExecution.tool,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error(
      "Error procesando solicitud de Bolsi:",
      error
    );

    const message =
      error instanceof Error
        ? error.message
        : "No se pudo consultar a Bolsi.";

    const status =
      getErrorStatus(error);

    return NextResponse.json(
      {
        error: message,
      },
      {
        status,
      }
    );
  }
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