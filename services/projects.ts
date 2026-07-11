import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";

import { db } from "@/lib/firebase/firebase";
import type { Project } from "@/types/project";

const COLLECTION_NAME = "projects";

function getDatabase() {
  if (!db) {
    throw new Error("Firestore no está configurado.");
  }

  return db;
}

export async function listProjects(ownerId?: string): Promise<Project[]> {
  if (!ownerId) return [];

  const firestore = getDatabase();

  const projectsQuery = query(
    collection(firestore, COLLECTION_NAME),
    where("ownerId", "==", ownerId)
  );

  const snapshot = await getDocs(projectsQuery);

  return snapshot.docs.map((document) => ({
    ...(document.data() as Project),
    id: document.id,
  }));
}

export function createProject(
  ownerId: string,
  project: Project
): Promise<Project>;

export function createProject(project: Project): Promise<Project>;

export async function createProject(
  ownerIdOrProject: string | Project,
  possibleProject?: Project
): Promise<Project> {
  const firestore = getDatabase();

  const project =
    typeof ownerIdOrProject === "string"
      ? possibleProject
      : ownerIdOrProject;

  if (!project) {
    throw new Error("No se recibió el proyecto.");
  }

  const ownerId =
    typeof ownerIdOrProject === "string"
      ? ownerIdOrProject
      : project.ownerId ?? "demo-user";

  const now = new Date().toISOString();

  const payload = {
    ...project,
    ownerId,
    createdAt: project.createdAt ?? now,
    updatedAt: now,
    serverCreatedAt: serverTimestamp(),
  };

  const documentReference = await addDoc(
    collection(firestore, COLLECTION_NAME),
    payload
  );

  return {
    ...payload,
    id: documentReference.id,
  } as Project;
}

export async function updateProject(
  projectId: string,
  project: Project
): Promise<Project> {
  const firestore = getDatabase();

  const updatedProject: Project = {
    ...project,
    id: projectId,
    updatedAt: new Date().toISOString(),
  };

  await updateDoc(doc(firestore, COLLECTION_NAME, projectId), {
    ...updatedProject,
  });

  return updatedProject;
}

export async function deleteProject(
  projectId: string
): Promise<void> {
  const firestore = getDatabase();

  await deleteDoc(doc(firestore, COLLECTION_NAME, projectId));
}