import { createDocument, deleteDocument, getDocument, listDocuments, updateDocument, type FirestoreEntity } from "@/services/firestoreService";

const COLLECTION_NAME = "users";

export interface UserDoc extends FirestoreEntity {
  email?: string;
  displayName?: string;
  photoURL?: string | null;
}

export async function listUsers(ownerId?: string) {
  return listDocuments<UserDoc>(COLLECTION_NAME, ownerId);
}

export async function getUser(id: string) {
  return getDocument<UserDoc>(COLLECTION_NAME, id);
}

export async function createUser(payload: Omit<UserDoc, "id">) {
  return createDocument<UserDoc>(COLLECTION_NAME, payload);
}

export async function updateUser(id: string, payload: Partial<UserDoc>) {
  return updateDocument<UserDoc>(COLLECTION_NAME, id, payload);
}

export async function deleteUser(id: string) {
  return deleteDocument(COLLECTION_NAME, id);
}
