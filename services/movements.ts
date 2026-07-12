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
import type { Movement } from "@/types/movement";

const COLLECTION_NAME = "movements";

export type MovementDoc = Movement;

function getDatabase() {
  if (!db) {
    throw new Error("Firestore no está configurado.");
  }

  return db;
}

function sortMovements(movements: Movement[]): Movement[] {
  return movements.sort(
    (a, b) =>
      new Date(b.date).getTime() - new Date(a.date).getTime()
  );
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

  const movements = snapshot.docs.map((document) => ({
    ...(document.data() as Movement),
    id: document.id,
  }));

  return sortMovements(movements);
}

export function subscribeToMovements(
  ownerId: string,
  onData: (movements: MovementDoc[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const firestore = getDatabase();

  const movementsQuery = query(
    collection(firestore, COLLECTION_NAME),
    where("ownerId", "==", ownerId)
  );

  return onSnapshot(
    movementsQuery,
    (snapshot) => {
      const movements = snapshot.docs.map((document) => ({
        ...(document.data() as Movement),
        id: document.id,
      }));

      onData(sortMovements(movements));
    },
    (error) => {
      console.error("Error escuchando movimientos:", error);
      onError?.(error);
    }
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
    createdBy: movement.createdBy ?? ownerId,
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
): Promise<MovementDoc> {
  const firestore = getDatabase();

  const updatedMovement: Movement = {
    ...movement,
    id: movementId,
    updatedAt: new Date().toISOString(),
  };

  await updateDoc(
    doc(firestore, COLLECTION_NAME, movementId),
    updatedMovement
  );

  return updatedMovement;
}

export async function deleteMovement(
  movementId: string
): Promise<void> {
  const firestore = getDatabase();

  await deleteDoc(
    doc(firestore, COLLECTION_NAME, movementId)
  );
}