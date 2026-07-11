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
import type { Budget } from "@/types/budget";

const COLLECTION_NAME = "budgets";

function getDatabase() {
  if (!db) {
    throw new Error("Firestore no está configurado.");
  }

  return db;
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

  return snapshot.docs.map((document) => ({
    ...(document.data() as Budget),
    id: document.id,
  }));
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

  const existingData = budget as Budget & {
    ownerId?: string;
    createdAt?: string;
    updatedAt?: string;
  };

  const ownerId =
    typeof ownerIdOrBudget === "string"
      ? ownerIdOrBudget
      : existingData.ownerId ?? "demo-user";

  const now = new Date().toISOString();

  const payload = {
    ...budget,
    ownerId,
    createdAt: existingData.createdAt ?? now,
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
  } as Budget;
}

export async function updateBudget(
  budgetId: string,
  budget: Budget
): Promise<Budget> {
  const firestore = getDatabase();
  const now = new Date().toISOString();

  const updatedBudget = {
    ...budget,
    id: budgetId,
    updatedAt: now,
  };

  await updateDoc(
    doc(firestore, COLLECTION_NAME, budgetId),
    updatedBudget
  );

  return updatedBudget as Budget;
}

export async function deleteBudget(
  budgetId: string
): Promise<void> {
  const firestore = getDatabase();

  await deleteDoc(
    doc(firestore, COLLECTION_NAME, budgetId)
  );
}