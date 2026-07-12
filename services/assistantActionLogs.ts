import {
  addDoc,
  collection,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  writeBatch,
  type Unsubscribe,
} from "firebase/firestore";

import { db } from "@/lib/firebase/firebase";
import type {
  AssistantAction,
  AssistantIntentData,
} from "@/lib/assistant/actions";

const COLLECTION_NAME = "assistantActionLogs";

export type AssistantActionStatus =
  | "completed"
  | "failed"
  | "cancelled";

export interface AssistantActionLog {
  id: string;
  ownerId: string;
  action: AssistantAction;
  status: AssistantActionStatus;
  message: string;
  data: AssistantIntentData;
  createdAt: string;
}

function getDatabase() {
  if (!db) {
    throw new Error("Firestore no está configurado.");
  }

  return db;
}

function sortLogs(
  logs: AssistantActionLog[]
): AssistantActionLog[] {
  return [...logs].sort(
    (first, second) =>
      new Date(second.createdAt).getTime() -
      new Date(first.createdAt).getTime()
  );
}

export async function saveAssistantActionLog(
  ownerId: string,
  action: AssistantAction,
  status: AssistantActionStatus,
  message: string,
  data: AssistantIntentData
): Promise<AssistantActionLog> {
  const firestore = getDatabase();
  const createdAt = new Date().toISOString();

  const payload = {
    ownerId,
    action,
    status,
    message,
    data,
    createdAt,
    serverCreatedAt: serverTimestamp(),
  };

  const documentReference = await addDoc(
    collection(firestore, COLLECTION_NAME),
    payload
  );

  return {
    id: documentReference.id,
    ownerId,
    action,
    status,
    message,
    data,
    createdAt,
  };
}

export function subscribeToAssistantActionLogs(
  ownerId: string,
  onData: (logs: AssistantActionLog[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const firestore = getDatabase();

  const logsQuery = query(
    collection(firestore, COLLECTION_NAME),
    where("ownerId", "==", ownerId)
  );

  return onSnapshot(
    logsQuery,
    (snapshot) => {
      const logs: AssistantActionLog[] =
        snapshot.docs.map((document) => {
          const data = document.data() as Omit<
            AssistantActionLog,
            "id"
          >;

          return {
            ...data,
            id: document.id,
          };
        });

      onData(sortLogs(logs));
    },
    (error) => {
      console.error(
        "Error sincronizando acciones de Bolsi:",
        error
      );

      onError?.(error);
    }
  );
}

export async function listAssistantActionLogs(
  ownerId: string
): Promise<AssistantActionLog[]> {
  const firestore = getDatabase();

  const logsQuery = query(
    collection(firestore, COLLECTION_NAME),
    where("ownerId", "==", ownerId)
  );

  const snapshot = await getDocs(logsQuery);

  const logs: AssistantActionLog[] =
    snapshot.docs.map((document) => {
      const data = document.data() as Omit<
        AssistantActionLog,
        "id"
      >;

      return {
        ...data,
        id: document.id,
      };
    });

  return sortLogs(logs);
}

export async function clearAssistantActionLogs(
  ownerId: string
): Promise<void> {
  const firestore = getDatabase();

  const logsQuery = query(
    collection(firestore, COLLECTION_NAME),
    where("ownerId", "==", ownerId)
  );

  const snapshot = await getDocs(logsQuery);

  if (snapshot.empty) return;

  const batch = writeBatch(firestore);

  snapshot.docs.forEach((document) => {
    batch.delete(document.ref);
  });

  await batch.commit();
}