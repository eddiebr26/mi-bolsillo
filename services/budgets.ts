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
import type { Budget } from "@/types/budget";

const COLLECTION_NAME = "budgets";

function getDatabase() {
  if (!db) {
    throw new Error("Firestore no está configurado.");
  }

  return db;
}

function sortBudgets(budgets: Budget[]): Budget[] {
  return [...budgets].sort((a, b) =>
    a.month.localeCompare(b.month)
  );
}

export async function listBudgets(
  ownerId?: string
): Promise<Budget[]> {
  if (!ownerId) return [];

  const firestore = getDatabase();

  const budgetsQuery = query(
    collection(firestore, COLLECTION_NAME),
    where("ownerId", "==", ownerId)
  );

  const snapshot = await getDocs(budgetsQuery);

  const budgets = snapshot.docs.map((document) => ({
    ...(document.data() as Budget),
    id: document.id,
  }));

  return sortBudgets(budgets);
}

export function subscribeToBudgets(
  ownerId: string,
  onData: (budgets: Budget[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const firestore = getDatabase();

  const budgetsQuery = query(
    collection(firestore, COLLECTION_NAME),
    where("ownerId", "==", ownerId)
  );

  return onSnapshot(
    budgetsQuery,
    (snapshot) => {
      const budgets = snapshot.docs.map((document) => ({
        ...(document.data() as Budget),
        id: document.id,
      }));

      onData(sortBudgets(budgets));
    },
    (error) => {
      console.error("Error escuchando budgets:", error);
      onError?.(error);
    }
  );
}

export function createBudget(
  ownerId: string,
  budget: Budget
): Promise<Budget>;

export function createBudget(
  budget: Budget
): Promise<Budget>;

export async function createBudget(
  ownerIdOrBudget: string | Budget,
  possibleBudget?: Budget
): Promise<Budget> {
  const firestore = getDatabase();

  const budget =
    typeof ownerIdOrBudget === "string"
      ? possibleBudget
      : ownerIdOrBudget;

  if (!budget) {
    throw new Error("No se recibió el presupuesto.");
  }

  const ownerId =
    typeof ownerIdOrBudget === "string"
      ? ownerIdOrBudget
      : budget.ownerId ?? "demo-user";

  const now = new Date().toISOString();

  const payload = {
    ...budget,
    ownerId,
    createdAt: budget.createdAt ?? now,
    updatedAt: now,
    serverCreatedAt: serverTimestamp(),
  };

  const documentReference = await addDoc(
    collection(firestore, COLLECTION_NAME),
    payload
  );

  return {
    ...budget,
    ownerId,
    createdAt: budget.createdAt ?? now,
    updatedAt: now,
    id: documentReference.id,
  };
}

export async function updateBudget(
  budgetId: string,
  budget: Budget
): Promise<Budget> {
  const firestore = getDatabase();

  const updatedBudget: Budget = {
    ...budget,
    id: budgetId,
    updatedAt: new Date().toISOString(),
  };

  const firestorePayload: Record<string, unknown> = {
    ...updatedBudget,
  };

  await updateDoc(
    doc(firestore, COLLECTION_NAME, budgetId),
    firestorePayload
  );

  return updatedBudget;
}

export async function deleteBudget(
  budgetId: string
): Promise<void> {
  const firestore = getDatabase();

  await deleteDoc(
    doc(firestore, COLLECTION_NAME, budgetId)
  );
}