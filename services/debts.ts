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
import type { Debt } from "@/types/debt";

const COLLECTION_NAME = "debts";

function getDatabase() {
  if (!db) {
    throw new Error("Firestore no está configurado.");
  }

  return db;
}

function sortDebts(debts: Debt[]): Debt[] {
  return [...debts].sort((a, b) => {
    const firstDate = new Date(a.dueDate).getTime();
    const secondDate = new Date(b.dueDate).getTime();

    return firstDate - secondDate;
  });
}

export async function listDebts(ownerId?: string): Promise<Debt[]> {
  if (!ownerId) return [];

  const firestore = getDatabase();

  const debtsQuery = query(
    collection(firestore, COLLECTION_NAME),
    where("ownerId", "==", ownerId)
  );

  const snapshot = await getDocs(debtsQuery);

  const debts = snapshot.docs.map((document) => ({
    ...(document.data() as Debt),
    id: document.id,
  }));

  return sortDebts(debts);
}

export function subscribeToDebts(
  ownerId: string,
  onData: (debts: Debt[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const firestore = getDatabase();

  const debtsQuery = query(
    collection(firestore, COLLECTION_NAME),
    where("ownerId", "==", ownerId)
  );

  return onSnapshot(
    debtsQuery,
    (snapshot) => {
      const debts = snapshot.docs.map((document) => ({
        ...(document.data() as Debt),
        id: document.id,
      }));

      onData(sortDebts(debts));
    },
    (error) => {
      console.error("Error escuchando deudas:", error);
      onError?.(error);
    }
  );
}

export function createDebt(
  ownerId: string,
  debt: Debt
): Promise<Debt>;

export function createDebt(debt: Debt): Promise<Debt>;

export async function createDebt(
  ownerIdOrDebt: string | Debt,
  possibleDebt?: Debt
): Promise<Debt> {
  const firestore = getDatabase();

  const debt =
    typeof ownerIdOrDebt === "string"
      ? possibleDebt
      : ownerIdOrDebt;

  if (!debt) {
    throw new Error("No se recibió la deuda.");
  }

  const ownerId =
    typeof ownerIdOrDebt === "string"
      ? ownerIdOrDebt
      : debt.ownerId ?? "demo-user";

  const now = new Date().toISOString();

  const payload = {
    ...debt,
    ownerId,
    createdAt: debt.createdAt ?? now,
    updatedAt: now,
    serverCreatedAt: serverTimestamp(),
  };

  const documentReference = await addDoc(
    collection(firestore, COLLECTION_NAME),
    payload
  );

  return {
    ...debt,
    ownerId,
    createdAt: debt.createdAt ?? now,
    updatedAt: now,
    id: documentReference.id,
  };
}

export async function updateDebt(
  debtId: string,
  debt: Debt
): Promise<Debt> {
  const firestore = getDatabase();

  const updatedDebt: Debt = {
    ...debt,
    id: debtId,
    updatedAt: new Date().toISOString(),
  };

  const firestorePayload: Record<string, unknown> = {
    ...updatedDebt,
  };

  await updateDoc(
    doc(firestore, COLLECTION_NAME, debtId),
    firestorePayload
  );

  return updatedDebt;
}

export async function deleteDebt(
  debtId: string
): Promise<void> {
  const firestore = getDatabase();

  await deleteDoc(
    doc(firestore, COLLECTION_NAME, debtId)
  );
}