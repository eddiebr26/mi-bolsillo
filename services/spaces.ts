import {
  addDoc,
  collection,
  getDocs,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase/firebase";
import type { Space } from "@/types/space";

const COLLECTION_NAME = "spaces";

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

export async function listSpaces(ownerId?: string): Promise<Space[]> {
  if (!db) {
    return [createDefaultSpace(ownerId ?? "demo-user")];
  }

  if (!ownerId) {
    return [createDefaultSpace("demo-user")];
  }

  const q = query(
    collection(db, COLLECTION_NAME),
    where("ownerId", "==", ownerId)
  );

  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    return [createDefaultSpace(ownerId)];
  }

  return snapshot.docs.map((d) => ({
    ...(d.data() as Space),
    id: d.id,
  }));
}

export async function createSpace(
  ownerId: string,
  space: Space
): Promise<Space> {
  if (!db) {
    return space;
  }

  const now = new Date().toISOString();

  const payload = {
    ...space,
    ownerId,
    createdAt: space.createdAt || now,
    updatedAt: now,
    serverCreatedAt: serverTimestamp(),
  };

  const ref = await addDoc(collection(db, COLLECTION_NAME), payload);

  return {
    ...payload,
    id: ref.id,
  } as Space;
}