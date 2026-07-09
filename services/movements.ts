import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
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

  return snapshot.docs.map((document) => ({
    ...(document.data() as Movement),
    id: document.id,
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

export async function updateMovement(
  movementId: string,
  movement: Movement
): Promise<void> {
  if (!db) return;

  await updateDoc(doc(db, COLLECTION_NAME, movementId), {
    ...movement,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteMovement(movementId: string): Promise<void> {
  if (!db) return;

  await deleteDoc(doc(db, COLLECTION_NAME, movementId));
}