import type { AssistantAction } from "@/lib/assistant/actions";

export const DEFAULT_GEMINI_MODEL =
  process.env.GEMINI_MODEL ??
  "gemini-3.5-flash";

export const MAX_HISTORY_MESSAGES = 10;

export const MAX_TOOL_CONTEXT_LENGTH = 40000;

export const ALLOWED_ACTIONS: AssistantAction[] = [
  "none",
  "create_debt",
  "create_goal",
  "create_budget",
  "create_income",
  "create_expense",
];