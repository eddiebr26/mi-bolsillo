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

const defaultSpace: Space = {
  id: "space-personal",
  name: "Personal",
  type: "personal",
  members: "Solo tú",
  color: "emerald",
  icon: "👤",
};

export async function listSpaces(ownerId?: string): Promise<Space[]> {
  if (!db || !ownerId) return [defaultSpace];

  const q = query(
    collection(db, COLLECTION_NAME),
    where("ownerId", "==", ownerId)
  );

  const snapshot = await getDocs(q);

  const spaces = snapshot.docs.map((document) => ({
    ...(document.data() as Space),
    id: document.id,
  }));

  return spaces.length > 0 ? spaces : [defaultSpace];
}

export async function createSpace(
  ownerId: string,
  space: Space
): Promise<Space> {
  if (!db) return space;

  const payload = {
    ...space,
    ownerId,
    members: space.members || "Solo tú",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    serverCreatedAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, COLLECTION_NAME), payload);

  return {
    ...payload,
    id: docRef.id,
  } as Space;
}