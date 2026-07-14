import {
  executeAssistantTool,
  type AssistantToolName,
  type MovementSearchFilters,
} from "@/services/assistantTools";

export type ToolExecutionResult = {
  used: boolean;
  tool: AssistantToolName | null;
  data: unknown;
};

export async function executePlannerTool(
  ownerId: string,
  toolName: AssistantToolName | null,
  input: MovementSearchFilters = {}
): Promise<ToolExecutionResult> {
  if (!toolName) {
    return {
      used: false,
      tool: null,
      data: null,
    };
  }

  const result = await executeAssistantTool(
    ownerId,
    toolName,
    input
  );

  return {
    used: true,
    tool: toolName,
    data: result,
  };
}