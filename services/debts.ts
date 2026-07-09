import type { Debt } from "@/types/debt";
import { createDocument, deleteDocument, getDocument, listDocuments, updateDocument, type FirestoreEntity } from "@/services/firestoreService";

const COLLECTION_NAME = "debts";

export interface DebtDoc extends Debt, FirestoreEntity {}

export async function listDebts(ownerId?: string) {
  return listDocuments<DebtDoc>(COLLECTION_NAME, ownerId);
}

export async function getDebt(id: string) {
  return getDocument<DebtDoc>(COLLECTION_NAME, id);
}

export async function createDebt(payload: Omit<DebtDoc, "id">) {
  return createDocument<DebtDoc>(COLLECTION_NAME, payload);
}

export async function updateDebt(id: string, payload: Partial<DebtDoc>) {
  return updateDocument<DebtDoc>(COLLECTION_NAME, id, payload);
}

export async function deleteDebt(id: string) {
  return deleteDocument(COLLECTION_NAME, id);
}
