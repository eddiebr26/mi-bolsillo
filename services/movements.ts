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
import type { Movement } from "@/types/movement";

const COLLECTION_NAME = "movements";

export type MovementDoc = Movement;

function getDatabase() {
  if (!db) {
    throw new Error("Firestore no está configurado.");
  }

  return db;
}

export async function listMovements(
  ownerId?: string
): Promise<MovementDoc[]> {
  if (!ownerId) return [];

  const firestore = getDatabase();

  const movementsQuery = query(
    collection(firestore, COLLECTION_NAME),
    where("ownerId", "==", ownerId)
  );

  const snapshot = await getDocs(movementsQuery);

  return snapshot.docs
    .map((document) => ({
      ...(document.data() as Movement),
      id: document.id,
    }))
    .sort(
      (a, b) =>
        new Date(b.date).getTime() - new Date(a.date).getTime()
    );
}

export async function createMovement(
  ownerId: string,
  movement: Movement
): Promise<MovementDoc> {
  const firestore = getDatabase();
  const now = new Date().toISOString();

  const payload = {
    ...movement,
    ownerId,
    createdAt: movement.createdAt ?? now,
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
  } as MovementDoc;
}

export async function updateMovement(
  movementId: string,
  movement: Movement
): Promise<void> {
  const firestore = getDatabase();

  await updateDoc(doc(firestore, COLLECTION_NAME, movementId), {
    ...movement,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteMovement(
  movementId: string
): Promise<void> {
  const firestore = getDatabase();

  await deleteDoc(doc(firestore, COLLECTION_NAME, movementId));
}