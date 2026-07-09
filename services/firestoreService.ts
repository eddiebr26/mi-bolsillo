import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
  type CollectionReference,
  type DocumentData,
} from "firebase/firestore";
import { firestore } from "@/lib/firebase/firebase";

export interface FirestoreEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
  ownerId: string;
}

export function getCollectionRef<T extends DocumentData>(collectionName: string) {
  if (!firestore) {
    throw new Error("Firestore is not available");
  }

  return collection(firestore, collectionName) as CollectionReference<T>;
}

export async function listDocuments<T extends FirestoreEntity>(collectionName: string, ownerId?: string) {
  if (!firestore) {
    return [] as T[];
  }

  const constraints = ownerId ? [where("ownerId", "==", ownerId)] : [];
  const snapshot = await getDocs(query(getCollectionRef<T>(collectionName), ...constraints));

  return snapshot.docs.map((item) => {
    const data = item.data() as T & { id?: string };
    const { id: _ignoredId, ...restData } = data;

    return { ...(restData as Omit<T, "id">), id: item.id } as T;
  });
}

export async function getDocument<T extends FirestoreEntity>(collectionName: string, id: string) {
  if (!firestore) {
    return null;
  }

  const documentRef = doc(firestore, collectionName, id);
  const snapshot = await getDoc(documentRef);

  if (!snapshot.exists()) {
    return null;
  }

  const data = snapshot.data() as T & { id?: string };
  const { id: _ignoredId, ...restData } = data;

  return { ...(restData as Omit<T, "id">), id: snapshot.id } as T;
}

export async function createDocument<T extends FirestoreEntity>(collectionName: string, payload: Omit<T, "id">) {
  if (!firestore) {
    throw new Error("Firestore is not available");
  }

  const documentRef = await addDoc(getCollectionRef<T>(collectionName), payload as DocumentData);
  return documentRef.id;
}

export async function updateDocument<T extends FirestoreEntity>(collectionName: string, id: string, payload: Partial<T>) {
  if (!firestore) {
    throw new Error("Firestore is not available");
  }

  const documentRef = doc(firestore, collectionName, id);
  await updateDoc(documentRef, payload as DocumentData);
}

export async function upsertDocument<T extends FirestoreEntity>(collectionName: string, id: string, payload: Omit<T, "id">) {
  if (!firestore) {
    throw new Error("Firestore is not available");
  }

  const documentRef = doc(firestore, collectionName, id);
  await setDoc(documentRef, payload as DocumentData);
}

export async function deleteDocument(collectionName: string, id: string) {
  if (!firestore) {
    throw new Error("Firestore is not available");
  }

  const documentRef = doc(firestore, collectionName, id);
  await deleteDoc(documentRef);
}
