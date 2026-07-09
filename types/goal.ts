export interface Goal {
  id: string;
  createdAt: string;
  updatedAt: string;
  ownerId: string;
  spaceId: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  category: string;
}
