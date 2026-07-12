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

const COLLECTION_NAME = "assistantMessages";

export type AssistantMessageRole = "user" | "assistant";

export interface AssistantHistoryMessage {
  id: string;
  ownerId: string;
  role: AssistantMessageRole;
  content: string;
  createdAt: string;
}

function getDatabase() {
  if (!db) {
    throw new Error("Firestore no está configurado.");
  }

  return db;
}

function sortMessages(
  messages: AssistantHistoryMessage[]
): AssistantHistoryMessage[] {
  return [...messages].sort(
    (first, second) =>
      new Date(first.createdAt).getTime() -
      new Date(second.createdAt).getTime()
  );
}

export function subscribeToAssistantHistory(
  ownerId: string,
  onData: (messages: AssistantHistoryMessage[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const firestore = getDatabase();

  const historyQuery = query(
    collection(firestore, COLLECTION_NAME),
    where("ownerId", "==", ownerId)
  );

  return onSnapshot(
    historyQuery,
    (snapshot) => {
      const messages: AssistantHistoryMessage[] =
        snapshot.docs.map((messageDocument) => {
          const data = messageDocument.data() as Omit<
            AssistantHistoryMessage,
            "id"
          >;

          return {
            ...data,
            id: messageDocument.id,
          };
        });

      onData(sortMessages(messages));
    },
    (error) => {
      console.error(
        "Error sincronizando el historial de Bolsi:",
        error
      );

      onError?.(error);
    }
  );
}

export async function saveAssistantMessage(
  ownerId: string,
  role: AssistantMessageRole,
  content: string
): Promise<AssistantHistoryMessage> {
  const firestore = getDatabase();
  const createdAt = new Date().toISOString();

  const documentReference = await addDoc(
    collection(firestore, COLLECTION_NAME),
    {
      ownerId,
      role,
      content,
      createdAt,
      serverCreatedAt: serverTimestamp(),
    }
  );

  return {
    id: documentReference.id,
    ownerId,
    role,
    content,
    createdAt,
  };
}

export async function clearAssistantHistory(
  ownerId: string
): Promise<void> {
  const firestore = getDatabase();

  const historyQuery = query(
    collection(firestore, COLLECTION_NAME),
    where("ownerId", "==", ownerId)
  );

  const snapshot = await getDocs(historyQuery);

  if (snapshot.empty) {
    return;
  }

  const batch = writeBatch(firestore);

  snapshot.docs.forEach((messageDocument) => {
    batch.delete(messageDocument.ref);
  });

  await batch.commit();
}