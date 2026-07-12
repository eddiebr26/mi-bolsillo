import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Unsubscribe,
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

function sortProjects(projects: Project[]): Project[] {
  return [...projects].sort((a, b) => {
    const firstDate = new Date(a.createdAt).getTime();
    const secondDate = new Date(b.createdAt).getTime();

    return secondDate - firstDate;
  });
}

export async function listProjects(
  ownerId?: string
): Promise<Project[]> {
  if (!ownerId) return [];

  const firestore = getDatabase();

  const projectsQuery = query(
    collection(firestore, COLLECTION_NAME),
    where("ownerId", "==", ownerId)
  );

  const snapshot = await getDocs(projectsQuery);

  const projects = snapshot.docs.map((document) => ({
    ...(document.data() as Project),
    id: document.id,
  }));

  return sortProjects(projects);
}

export function subscribeToProjects(
  ownerId: string,
  onData: (projects: Project[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const firestore = getDatabase();

  const projectsQuery = query(
    collection(firestore, COLLECTION_NAME),
    where("ownerId", "==", ownerId)
  );

  return onSnapshot(
    projectsQuery,
    (snapshot) => {
      const projects = snapshot.docs.map((document) => ({
        ...(document.data() as Project),
        id: document.id,
      }));

      onData(sortProjects(projects));
    },
    (error) => {
      console.error("Error escuchando proyectos:", error);
      onError?.(error);
    }
  );
}

export function createProject(
  ownerId: string,
  project: Project
): Promise<Project>;

export function createProject(
  project: Project
): Promise<Project>;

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
    ...project,
    ownerId,
    createdAt: project.createdAt ?? now,
    updatedAt: now,
    id: documentReference.id,
  };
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

  const firestorePayload: Record<string, unknown> = {
    ...updatedProject,
  };

  await updateDoc(
    doc(firestore, COLLECTION_NAME, projectId),
    firestorePayload
  );

  return updatedProject;
}

export async function deleteProject(
  projectId: string
): Promise<void> {
  const firestore = getDatabase();

  await deleteDoc(
    doc(firestore, COLLECTION_NAME, projectId)
  );
}