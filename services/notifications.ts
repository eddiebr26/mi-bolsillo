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
import type { NotificationItem as Notification } from "@/types/notification";

const COLLECTION_NAME = "notifications";

type NotificationRecord = Notification & {
  ownerId?: string;
  updatedAt?: string;
};

function getDatabase() {
  if (!db) {
    throw new Error("Firestore no está configurado.");
  }

  return db;
}

export async function listNotifications(
  ownerId?: string
): Promise<Notification[]> {
  if (!ownerId) return [];

  const firestore = getDatabase();

  const notificationsQuery = query(
    collection(firestore, COLLECTION_NAME),
    where("ownerId", "==", ownerId)
  );

  const snapshot = await getDocs(notificationsQuery);

  return snapshot.docs
    .map((document) => ({
      ...(document.data() as Notification),
      id: document.id,
    }))
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    );
}

export async function createNotification(
  ownerId: string,
  notification: Notification
): Promise<Notification> {
  const firestore = getDatabase();
  const now = new Date().toISOString();

  const payload: NotificationRecord = {
    ...notification,
    ownerId,
    createdAt: notification.createdAt || now,
    updatedAt: now,
  };

  const documentReference = await addDoc(
    collection(firestore, COLLECTION_NAME),
    {
      ...payload,
      serverCreatedAt: serverTimestamp(),
    }
  );

  return {
    ...notification,
    id: documentReference.id,
    createdAt: payload.createdAt,
  };
}

export async function markNotificationAsRead(
  notificationId: string
): Promise<void> {
  const firestore = getDatabase();

  await updateDoc(
    doc(firestore, COLLECTION_NAME, notificationId),
    {
      read: true,
      updatedAt: new Date().toISOString(),
    }
  );
}

export async function markNotificationAsUnread(
  notificationId: string
): Promise<void> {
  const firestore = getDatabase();

  await updateDoc(
    doc(firestore, COLLECTION_NAME, notificationId),
    {
      read: false,
      updatedAt: new Date().toISOString(),
    }
  );
}

export async function deleteNotification(
  notificationId: string
): Promise<void> {
  const firestore = getDatabase();

  await deleteDoc(
    doc(firestore, COLLECTION_NAME, notificationId)
  );
}