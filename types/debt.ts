export type DebtKind = "i_owe" | "they_owe_me";
export type DebtStatus = "pending" | "paid";

export interface Debt {
  id: string;
  createdAt: string;
  updatedAt: string;
  ownerId: string;
  spaceId: string;
  kind: DebtKind;
  person: string;
  amount: number;
  paidAmount: number;
  dueDate: string;
  note: string;
  status: DebtStatus;
}
