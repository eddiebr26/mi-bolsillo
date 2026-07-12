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
import type { Space } from "@/types/space";

const COLLECTION_NAME = "spaces";

function getDatabase() {
  if (!db) {
    throw new Error("Firestore no está configurado.");
  }

  return db;
}

function createDefaultSpace(ownerId: string): Space {
  const now = new Date().toISOString();

  return {
    id: "space-personal",
    createdAt: now,
    updatedAt: now,
    ownerId,
    name: "Personal",
    type: "personal",
    members: "Solo tú",
    color: "emerald",
    icon: "👤",
  };
}

function sortSpaces(spaces: Space[]) {
  return [...spaces].sort((a, b) =>
    a.name.localeCompare(b.name)
  );
}

export async function listSpaces(
  ownerId?: string
): Promise<Space[]> {
  if (!ownerId) return [];

  const firestore = getDatabase();

  const spacesQuery = query(
    collection(firestore, COLLECTION_NAME),
    where("ownerId", "==", ownerId)
  );

  const snapshot = await getDocs(spacesQuery);

  if (snapshot.empty) {
    return [createDefaultSpace(ownerId)];
  }

  const spaces = snapshot.docs.map((document) => ({
    ...(document.data() as Space),
    id: document.id,
  }));

  return sortSpaces(spaces);
}

export function subscribeToSpaces(
  ownerId: string,
  onData: (spaces: Space[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const firestore = getDatabase();

  const spacesQuery = query(
    collection(firestore, COLLECTION_NAME),
    where("ownerId", "==", ownerId)
  );

  return onSnapshot(
    spacesQuery,
    (snapshot) => {
      if (snapshot.empty) {
        onData([createDefaultSpace(ownerId)]);
        return;
      }

      const spaces = snapshot.docs.map((document) => ({
        ...(document.data() as Space),
        id: document.id,
      }));

      onData(sortSpaces(spaces));
    },
    (error) => {
      console.error("Error escuchando espacios:", error);
      onError?.(error);
    }
  );
}

export async function createSpace(
  ownerId: string,
  space: Space
): Promise<Space> {
  const firestore = getDatabase();
  const now = new Date().toISOString();

  const payload = {
    ...space,
    ownerId,
    createdAt: space.createdAt || now,
    updatedAt: now,
    serverCreatedAt: serverTimestamp(),
  };

  const documentReference = await addDoc(
    collection(firestore, COLLECTION_NAME),
    payload
  );

  return {
    ...space,
    ownerId,
    createdAt: space.createdAt || now,
    updatedAt: now,
    id: documentReference.id,
  };
}

export async function updateSpace(
  spaceId: string,
  space: Space
): Promise<Space> {
  const firestore = getDatabase();

  const updatedSpace: Space = {
    ...space,
    id: spaceId,
    updatedAt: new Date().toISOString(),
  };

  await updateDoc(
    doc(firestore, COLLECTION_NAME, spaceId),
    {
      name: updatedSpace.name,
      type: updatedSpace.type,
      members: updatedSpace.members,
      color: updatedSpace.color,
      icon: updatedSpace.icon,
      updatedAt: updatedSpace.updatedAt,
    }
  );

  return updatedSpace;
}

export async function deleteSpace(
  spaceId: string
): Promise<void> {
  if (spaceId === "space-personal") {
    throw new Error(
      "El espacio personal predeterminado no se puede eliminar."
    );
  }

  const firestore = getDatabase();

  await deleteDoc(
    doc(firestore, COLLECTION_NAME, spaceId)
  );
}