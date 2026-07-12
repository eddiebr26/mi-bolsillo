import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";

import { db } from "@/lib/firebase/firebase";

const COLLECTION_NAME = "users";

function getDatabase() {
  if (!db) {
    throw new Error("Firestore no está configurado.");
  }

  return db;
}

export interface AppUser {
  id: string;
  email: string;
  displayName: string;
  photoURL?: string;
  createdAt: string;
  updatedAt: string;
}

export async function getUser(
  userId: string
): Promise<AppUser | null> {
  const firestore = getDatabase();

  const snapshot = await getDoc(
    doc(firestore, COLLECTION_NAME, userId)
  );

  if (!snapshot.exists()) {
    return null;
  }

  return {
    ...(snapshot.data() as AppUser),
    id: snapshot.id,
  };
}

export async function listUsers(): Promise<AppUser[]> {
  const firestore = getDatabase();

  const snapshot = await getDocs(
    query(collection(firestore, COLLECTION_NAME))
  );

  return snapshot.docs.map((document) => ({
    ...(document.data() as AppUser),
    id: document.id,
  }));
}

export async function findUserByEmail(
  email: string
): Promise<AppUser | null> {
  const firestore = getDatabase();

  const snapshot = await getDocs(
    query(
      collection(firestore, COLLECTION_NAME),
      where("email", "==", email)
    )
  );

  if (snapshot.empty) {
    return null;
  }

  const document = snapshot.docs[0];

  return {
    ...(document.data() as AppUser),
    id: document.id,
  };
}

export async function saveUser(
  user: AppUser
): Promise<AppUser> {
  const firestore = getDatabase();

  await setDoc(
    doc(firestore, COLLECTION_NAME, user.id),
    user
  );

  return user;
}

export async function updateUser(
  userId: string,
  updates: Partial<AppUser>
): Promise<void> {
  const firestore = getDatabase();

  await updateDoc(
    doc(firestore, COLLECTION_NAME, userId),
    {
      ...updates,
      updatedAt: new Date().toISOString(),
    }
  );
}