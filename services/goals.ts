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
import type { Goal } from "@/types/goal";

const COLLECTION_NAME = "goals";

function getDatabase() {
  if (!db) {
    throw new Error("Firestore no está configurado.");
  }

  return db;
}

function sortGoals(goals: Goal[]): Goal[] {
  return [...goals].sort(
    (a, b) =>
      new Date(a.deadline).getTime() -
      new Date(b.deadline).getTime()
  );
}

export async function listGoals(
  ownerId?: string
): Promise<Goal[]> {
  if (!ownerId) return [];

  const firestore = getDatabase();

  const goalsQuery = query(
    collection(firestore, COLLECTION_NAME),
    where("ownerId", "==", ownerId)
  );

  const snapshot = await getDocs(goalsQuery);

  const goals = snapshot.docs.map((document) => ({
    ...(document.data() as Goal),
    id: document.id,
  }));

  return sortGoals(goals);
}

export function subscribeToGoals(
  ownerId: string,
  onData: (goals: Goal[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const firestore = getDatabase();

  const goalsQuery = query(
    collection(firestore, COLLECTION_NAME),
    where("ownerId", "==", ownerId)
  );

  return onSnapshot(
    goalsQuery,
    (snapshot) => {
      const goals = snapshot.docs.map((document) => ({
        ...(document.data() as Goal),
        id: document.id,
      }));

      onData(sortGoals(goals));
    },
    (error) => {
      console.error("Error escuchando metas:", error);
      onError?.(error);
    }
  );
}

export function createGoal(
  ownerId: string,
  goal: Goal
): Promise<Goal>;

export function createGoal(goal: Goal): Promise<Goal>;

export async function createGoal(
  ownerIdOrGoal: string | Goal,
  possibleGoal?: Goal
): Promise<Goal> {
  const firestore = getDatabase();

  const goal =
    typeof ownerIdOrGoal === "string"
      ? possibleGoal
      : ownerIdOrGoal;

  if (!goal) {
    throw new Error("No se recibió la meta.");
  }

  const ownerId =
    typeof ownerIdOrGoal === "string"
      ? ownerIdOrGoal
      : goal.ownerId ?? "demo-user";

  const now = new Date().toISOString();

  const payload = {
    ...goal,
    ownerId,
    createdAt: goal.createdAt ?? now,
    updatedAt: now,
    serverCreatedAt: serverTimestamp(),
  };

  const documentReference = await addDoc(
    collection(firestore, COLLECTION_NAME),
    payload
  );

  return {
    ...goal,
    ownerId,
    createdAt: goal.createdAt ?? now,
    updatedAt: now,
    id: documentReference.id,
  };
}

export async function updateGoal(
  goalId: string,
  goal: Goal
): Promise<Goal> {
  const firestore = getDatabase();

  const updatedGoal: Goal = {
    ...goal,
    id: goalId,
    updatedAt: new Date().toISOString(),
  };

  const firestorePayload: Record<string, unknown> = {
    ...updatedGoal,
  };

  await updateDoc(
    doc(firestore, COLLECTION_NAME, goalId),
    firestorePayload
  );

  return updatedGoal;
}

export async function deleteGoal(
  goalId: string
): Promise<void> {
  const firestore = getDatabase();

  await deleteDoc(
    doc(firestore, COLLECTION_NAME, goalId)
  );
}