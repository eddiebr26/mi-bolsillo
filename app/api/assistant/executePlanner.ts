import { createAssistantPlan } from "@/lib/assistant/planner";
import { executePlannerTool } from "@/lib/assistant/executor";

import type { AssistantToolPlan } from "@/lib/assistant/tools";
import type { ToolExecutionResult } from "@/lib/assistant/executor";

export type ExecutePlannerResult = {
  plan: AssistantToolPlan;
  toolExecution: ToolExecutionResult;
};

export async function executePlanner({
  apiKey,
  ownerId,
  question,
}: {
  apiKey: string;
  ownerId: string;
  question: string;
}): Promise<ExecutePlannerResult> {
  const plan = await createAssistantPlan(
    apiKey,
    question
  );

  if (!plan.needsTool || !plan.toolCall) {
    return {
      plan,
      toolExecution: {
        used: false,
        tool: null,
        data: null,
      },
    };
  }

  try {
    const toolExecution =
      await executePlannerTool(
        ownerId,
        plan.toolCall.name,
        plan.toolCall.input
      );

    return {
      plan,
      toolExecution,
    };
  } catch (error) {
    console.error(
      "Error ejecutando herramienta de Bolsi:",
      error
    );

    return {
      plan,
      toolExecution: {
        used: false,
        tool: plan.toolCall.name,
        data: null,
      },
    };
  }
}