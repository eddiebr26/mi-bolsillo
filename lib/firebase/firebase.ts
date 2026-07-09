import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDwGX9yFwGSJcdlO-iMrZ3mXQKzTC_Qk50",
  authDomain: "mi-bolsi.firebaseapp.com",
  projectId: "mi-bolsi",
  storageBucket: "mi-bolsi.firebasestorage.app",
  messagingSenderId: "270331235529",
  appId: "1:270331235529:web:ece21d0b2aa90254639118",
};

export const isFirebaseConfigured = true;

export const app: FirebaseApp = getApps().length
  ? getApps()[0]
  : initializeApp(firebaseConfig);

export const auth: Auth = getAuth(app);

export const db: Firestore = getFirestore(app);

export const firestore = db;