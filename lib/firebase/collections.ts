export const FIREBASE_COLLECTIONS = {
  users: "users",
  movements: "movements",
  spaces: "spaces",
  debts: "debts",
  projects: "projects",
  goals: "goals",
  reports: "reports",
} as const;

export type FirebaseCollectionName =
  (typeof FIREBASE_COLLECTIONS)[keyof typeof FIREBASE_COLLECTIONS];
