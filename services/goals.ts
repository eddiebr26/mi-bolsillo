import type { Goal } from "@/types/goal";
import { createDocument, deleteDocument, getDocument, listDocuments, updateDocument, type FirestoreEntity } from "@/services/firestoreService";

const COLLECTION_NAME = "goals";

export interface GoalDoc extends Goal, FirestoreEntity {}

export async function listGoals(ownerId?: string) {
  return listDocuments<GoalDoc>(COLLECTION_NAME, ownerId);
}

export async function getGoal(id: string) {
  return getDocument<GoalDoc>(COLLECTION_NAME, id);
}

export async function createGoal(payload: Omit<GoalDoc, "id">) {
  return createDocument<GoalDoc>(COLLECTION_NAME, payload);
}

export async function updateGoal(id: string, payload: Partial<GoalDoc>) {
  return updateDocument<GoalDoc>(COLLECTION_NAME, id, payload);
}

export async function deleteGoal(id: string) {
  return deleteDocument(COLLECTION_NAME, id);
}
