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
import type { Goal } from "@/types/goal";

const COLLECTION_NAME = "goals";

function getDatabase() {
  if (!db) {
    throw new Error("Firestore no está configurado.");
  }

  return db;
}

export async function listGoals(ownerId?: string): Promise<Goal[]> {
  if (!ownerId) return [];

  const firestore = getDatabase();

  const goalsQuery = query(
    collection(firestore, COLLECTION_NAME),
    where("ownerId", "==", ownerId)
  );

  const snapshot = await getDocs(goalsQuery);

  return snapshot.docs
    .map((document) => ({
      ...(document.data() as Goal),
      id: document.id,
    }))
    .sort(
      (a, b) =>
        new Date(a.deadline).getTime() -
        new Date(b.deadline).getTime()
    );
}

/*
  Compatible temporalmente con ambas formas:

  createGoal(ownerId, goal)
  createGoal(goal)
*/
export function createGoal(ownerId: string, goal: Goal): Promise<Goal>;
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
    ...payload,
    id: documentReference.id,
  } as Goal;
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

  await updateDoc(doc(firestore, COLLECTION_NAME, goalId), {
    ...updatedGoal,
  });

  return updatedGoal;
}

export async function deleteGoal(goalId: string): Promise<void> {
  const firestore = getDatabase();

  await deleteDoc(doc(firestore, COLLECTION_NAME, goalId));
}