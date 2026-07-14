export type CustomerStatus =
  | "lead"
  | "prospect"
  | "active"
  | "inactive"
  | "blocked";

export interface Customer {
  id: string;

  organizationId: string;

  name: string;
  company: string;

  email: string;
  phone: string;

  address: string;

  taxId: string;

  notes: string;

  status: CustomerStatus;

  totalSales: number;
  totalDebt: number;

  createdAt: string;
  updatedAt: string;
}

export interface Supplier {
  id: string;

  organizationId: string;

  name: string;

  email: string;

  phone: string;

  address: string;

  notes: string;

  createdAt: string;
  updatedAt: string;
}

export interface ContactPerson {
  id: string;

  customerId: string;

  name: string;

  position: string;

  email: string;

  phone: string;

  isPrimary: boolean;
}