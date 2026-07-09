import type { Space } from "@/types/space";
import { createDocument, deleteDocument, getDocument, listDocuments, updateDocument, type FirestoreEntity } from "@/services/firestoreService";

const COLLECTION_NAME = "spaces";

export interface SpaceDoc extends Space, FirestoreEntity {}

export async function listSpaces(ownerId?: string) {
  return listDocuments<SpaceDoc>(COLLECTION_NAME, ownerId);
}

export async function getSpace(id: string) {
  return getDocument<SpaceDoc>(COLLECTION_NAME, id);
}

export async function createSpace(payload: Omit<SpaceDoc, "id">) {
  return createDocument<SpaceDoc>(COLLECTION_NAME, payload);
}

export async function updateSpace(id: string, payload: Partial<SpaceDoc>) {
  return updateDocument<SpaceDoc>(COLLECTION_NAME, id, payload);
}

export async function deleteSpace(id: string) {
  return deleteDocument(COLLECTION_NAME, id);
}
