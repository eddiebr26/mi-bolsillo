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
import type { Debt } from "@/types/debt";

const COLLECTION_NAME = "debts";

function getDatabase() {
  if (!db) {
    throw new Error("Firestore no está configurado.");
  }

  return db;
}

export async function listDebts(ownerId?: string): Promise<Debt[]> {
  if (!ownerId) return [];

  const firestore = getDatabase();

  const debtsQuery = query(
    collection(firestore, COLLECTION_NAME),
    where("ownerId", "==", ownerId)
  );

  const snapshot = await getDocs(debtsQuery);

  return snapshot.docs
    .map((document) => ({
      ...(document.data() as Debt),
      id: document.id,
    }))
    .sort(
      (a, b) =>
        new Date(a.dueDate).getTime() -
        new Date(b.dueDate).getTime()
    );
}

/*
  Permite ambas formas mientras terminamos la migración:

  createDebt(ownerId, debt)
  createDebt(debt)
*/
export function createDebt(ownerId: string, debt: Debt): Promise<Debt>;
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
    ...payload,
    id: documentReference.id,
  } as Debt;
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

  await updateDoc(doc(firestore, COLLECTION_NAME, debtId), {
    ...updatedDebt,
  });

  return updatedDebt;
}

export async function deleteDebt(debtId: string): Promise<void> {
  const firestore = getDatabase();

  await deleteDoc(doc(firestore, COLLECTION_NAME, debtId));
}