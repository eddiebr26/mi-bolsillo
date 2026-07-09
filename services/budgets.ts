import type { Budget } from "@/types/budget";
import { createDocument, deleteDocument, getDocument, listDocuments, updateDocument, type FirestoreEntity } from "@/services/firestoreService";

const COLLECTION_NAME = "budgets";

export interface BudgetDoc extends Budget, FirestoreEntity {}

export async function listBudgets(ownerId?: string) {
  return listDocuments<BudgetDoc>(COLLECTION_NAME, ownerId);
}

export async function getBudget(id: string) {
  return getDocument<BudgetDoc>(COLLECTION_NAME, id);
}

export async function createBudget(payload: Omit<BudgetDoc, "id">) {
  return createDocument<BudgetDoc>(COLLECTION_NAME, payload);
}

export async function updateBudget(id: string, payload: Partial<BudgetDoc>) {
  return updateDocument<BudgetDoc>(COLLECTION_NAME, id, payload);
}

export async function deleteBudget(id: string) {
  return deleteDocument(COLLECTION_NAME, id);
}
