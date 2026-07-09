export interface Budget {
  id: string;
  createdAt: string;
  updatedAt: string;
  ownerId: string;
  spaceId: string;
  name: string;
  amount: number;
  spent: number;
  month: string;
  category: string;
}
