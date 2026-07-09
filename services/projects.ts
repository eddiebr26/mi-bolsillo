import type { Project } from "@/types/project";
import { createDocument, deleteDocument, getDocument, listDocuments, updateDocument, type FirestoreEntity } from "@/services/firestoreService";

const COLLECTION_NAME = "projects";

export interface ProjectDoc extends Project, FirestoreEntity {}

export async function listProjects(ownerId?: string) {
  return listDocuments<ProjectDoc>(COLLECTION_NAME, ownerId);
}

export async function getProject(id: string) {
  return getDocument<ProjectDoc>(COLLECTION_NAME, id);
}

export async function createProject(payload: Omit<ProjectDoc, "id">) {
  return createDocument<ProjectDoc>(COLLECTION_NAME, payload);
}

export async function updateProject(id: string, payload: Partial<ProjectDoc>) {
  return updateDocument<ProjectDoc>(COLLECTION_NAME, id, payload);
}

export async function deleteProject(id: string) {
  return deleteDocument(COLLECTION_NAME, id);
}
