export type MovementType = "income" | "expense";

export type Movement = {
  id: string;
  title: string;
  category: string;
  amount: number;
  date: string;
  type: MovementType;

  spaceId?: string;
  createdBy?: string;

  ownerId?: string;
  createdAt?: string;
  updatedAt?: string;

  description?: string;
  notes?: string;
  tags?: string[];
};