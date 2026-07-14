export interface SummaryItem {
  title: string;
  value: string;
  hint: string;
  icon: React.ReactNode;
  accent?: "emerald" | "slate" | "sky";
}

export interface MovementItem {
  id: string;
  title: string;
  category: string;
  amount: string;
  date: string;
  type: "income" | "expense";
}
export * from "./organization";
export * from "./customer";
export * from "./crm";
export * from "./audit";