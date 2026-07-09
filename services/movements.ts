import {
  addDoc,
  collection,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";

import { db } from "@/lib/firebase/firebase";
import type { Movement } from "@/types/movement";

const COLLECTION_NAME = "movements";

export type MovementDoc = Movement;

export async function listMovements(ownerId?: string): Promise<MovementDoc[]> {
  if (!db || !ownerId) return [];

  const q = query(
    collection(db, COLLECTION_NAME),
    where("ownerId", "==", ownerId),
    orderBy("date", "desc")
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((doc) => ({
    ...(doc.data() as Movement),
    id: doc.id,
  }));
}

export async function createMovement(
  ownerId: string,
  movement: Movement
): Promise<MovementDoc> {
  if (!db) return movement;

  const payload = {
    ...movement,
    ownerId,
    createdAt: movement.createdAt ?? new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    serverCreatedAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, COLLECTION_NAME), payload);

  return {
    ...payload,
    id: docRef.id,
  } as MovementDoc;
}