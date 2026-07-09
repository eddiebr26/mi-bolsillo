export type SpaceType = "personal" | "couple" | "family" | "business";

export interface Space {
  id: string;
  createdAt: string;
  updatedAt: string;
  ownerId: string;
  name: string;
  type: SpaceType;
  members: string;
  color: string;
  icon: string;
}
