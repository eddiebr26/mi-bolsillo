export type AssistantAction =
  | "none"
  | "create_debt"
  | "create_goal"
  | "create_budget"
  | "create_income"
  | "create_expense";

export interface AssistantIntentData {
  person?: string;
  amount?: number;
  dueDate?: string;
  note?: string;

  name?: string;
  category?: string;
  targetAmount?: number;
  deadline?: string;

  month?: string;
  title?: string;
  date?: string;
}

export interface AssistantIntent {
  action: AssistantAction;
  confidence: number;
  requiresConfirmation: boolean;
  confirmationMessage: string;
  data: AssistantIntentData;
}