export type LeadStatus =
  | "new"
  | "contacted"
  | "qualified"
  | "proposal"
  | "won"
  | "lost";

export interface Lead {
  id: string;

  organizationId: string;

  customerId?: string;

  name: string;

  email: string;

  phone: string;

  source: string;

  status: LeadStatus;

  estimatedValue: number;

  probability: number;

  assignedTo: string;

  notes: string;

  createdAt: string;
  updatedAt: string;
}

export interface Deal {
  id: string;

  organizationId: string;

  customerId: string;

  title: string;

  amount: number;

  stage:
    | "lead"
    | "proposal"
    | "negotiation"
    | "won"
    | "lost";

  closeDate: string;

  assignedTo: string;

  createdAt: string;

  updatedAt: string;
}

export interface Task {
  id: string;

  organizationId: string;

  title: string;

  description: string;

  assignedTo: string;

  dueDate: string;

  completed: boolean;

  createdAt: string;
}