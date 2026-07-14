import type {
  AssistantAction,
  AssistantIntent,
} from "@/lib/assistant/actions";

export type FinancialContext = {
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

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type AssistantRequest = {
  question?: string;
  context?: FinancialContext;
  history?: ChatMessage[];
};

export type GeminiResult = {
  answer?: string;
  action?: AssistantAction;
  confidence?: number;
  requiresConfirmation?: boolean;
  confirmationMessage?: string;
  data?: Record<string, unknown>;
};

export type AssistantApiResponse = {
  answer: string;
  intent: AssistantIntent;
  tool: {
    used: boolean;
    name: string | null;
  };
};