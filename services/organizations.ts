import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from "firebase/firestore";

import { db } from "@/lib/firebase/firebase";

import type {
  Organization,
  OrganizationMember,
  OrganizationRole,
  UserPlanPreferences,
} from "@/types/organization";

const ORGANIZATIONS_COLLECTION = "organizations";
const MEMBERS_COLLECTION = "organizationMembers";
const PREFERENCES_COLLECTION = "userPlanPreferences";

function getDatabase() {
  if (!db) {
    throw new Error("Firestore no está configurado.");
  }

  return db;
}

function createId(): string {
  return crypto.randomUUID();
}

export async function createOrganization(
  ownerId: string,
  data: {
    name: string;
    legalName?: string;
    taxId?: string;
    email?: string;
    phone?: string;
    country?: string;
    currency?: "DOP" | "USD";
  }
): Promise<Organization> {
  const firestore = getDatabase();
  const now = new Date().toISOString();

  const organization: Organization = {
    id: createId(),
    name: data.name.trim(),
    legalName: data.legalName?.trim() ?? "",
    taxId: data.taxId?.trim() ?? "",
    email: data.email?.trim() ?? "",
    phone: data.phone?.trim() ?? "",
    country: data.country?.trim() ?? "República Dominicana",
    currency: data.currency ?? "DOP",
    ownerId,
    plan: "business",
    status: "active",
    createdAt: now,
    updatedAt: now,
  };

  const organizationReference = await addDoc(
    collection(firestore, ORGANIZATIONS_COLLECTION),
    {
      ...organization,
      serverCreatedAt: serverTimestamp(),
    }
  );

  const savedOrganization: Organization = {
    ...organization,
    id: organizationReference.id,
  };

  await addDoc(
    collection(firestore, MEMBERS_COLLECTION),
    {
      organizationId: savedOrganization.id,
      userId: ownerId,
      name: "",
      email: "",
      role: "owner",
      status: "active",
      invitedBy: ownerId,
      createdAt: now,
      updatedAt: now,
      serverCreatedAt: serverTimestamp(),
    }
  );

  await saveUserPlanPreferences(ownerId, {
    subscriptionPlan: "business",
    personalMode: "premium",
    businessMode: "dashboard",
    activeOrganizationId: savedOrganization.id,
  });

  return savedOrganization;
}

export async function listUserOrganizations(
  userId: string
): Promise<Organization[]> {
  const firestore = getDatabase();

  const membershipsQuery = query(
    collection(firestore, MEMBERS_COLLECTION),
    where("userId", "==", userId),
    where("status", "==", "active")
  );

  const membershipsSnapshot = await getDocs(membershipsQuery);

  const organizationIds = membershipsSnapshot.docs.map(
    (membership) => membership.data().organizationId as string
  );

  if (organizationIds.length === 0) {
    return [];
  }

  const organizations = await Promise.all(
    organizationIds.map(async (organizationId) => {
      const organizationSnapshot = await getDoc(
        doc(
          firestore,
          ORGANIZATIONS_COLLECTION,
          organizationId
        )
      );

      if (!organizationSnapshot.exists()) {
        return null;
      }

      return {
        ...(organizationSnapshot.data() as Organization),
        id: organizationSnapshot.id,
      };
    })
  );

  return organizations.filter(
    (organization): organization is Organization =>
      organization !== null
  );
}

export function subscribeToUserOrganizations(
  userId: string,
  onData: (organizations: Organization[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const firestore = getDatabase();

  const membershipsQuery = query(
    collection(firestore, MEMBERS_COLLECTION),
    where("userId", "==", userId),
    where("status", "==", "active")
  );

  return onSnapshot(
    membershipsQuery,
    async () => {
      try {
        const organizations =
          await listUserOrganizations(userId);

        onData(organizations);
      } catch (error) {
        onError?.(
          error instanceof Error
            ? error
            : new Error(
                "No se pudieron cargar las empresas."
              )
        );
      }
    },
    (error) => {
      onError?.(error);
    }
  );
}

export async function getOrganization(
  organizationId: string
): Promise<Organization | null> {
  const firestore = getDatabase();

  const snapshot = await getDoc(
    doc(
      firestore,
      ORGANIZATIONS_COLLECTION,
      organizationId
    )
  );

  if (!snapshot.exists()) {
    return null;
  }

  return {
    ...(snapshot.data() as Organization),
    id: snapshot.id,
  };
}

export async function updateOrganization(
  organizationId: string,
  changes: Partial<
    Pick<
      Organization,
      | "name"
      | "legalName"
      | "taxId"
      | "email"
      | "phone"
      | "country"
      | "currency"
      | "status"
    >
  >
): Promise<void> {
  const firestore = getDatabase();

  await updateDoc(
    doc(
      firestore,
      ORGANIZATIONS_COLLECTION,
      organizationId
    ),
    {
      ...changes,
      updatedAt: new Date().toISOString(),
    }
  );
}

export async function addOrganizationMember(
  organizationId: string,
  invitedBy: string,
  data: {
    userId: string;
    name: string;
    email: string;
    role: Exclude<OrganizationRole, "owner">;
  }
): Promise<OrganizationMember> {
  const firestore = getDatabase();
  const now = new Date().toISOString();

  const payload = {
    organizationId,
    userId: data.userId,
    name: data.name.trim(),
    email: data.email.trim(),
    role: data.role,
    status: "active" as const,
    invitedBy,
    createdAt: now,
    updatedAt: now,
    serverCreatedAt: serverTimestamp(),
  };

  const memberReference = await addDoc(
    collection(firestore, MEMBERS_COLLECTION),
    payload
  );

  return {
    id: memberReference.id,
    organizationId,
    userId: data.userId,
    name: data.name.trim(),
    email: data.email.trim(),
    role: data.role,
    status: "active",
    invitedBy,
    createdAt: now,
    updatedAt: now,
  };
}

export async function listOrganizationMembers(
  organizationId: string
): Promise<OrganizationMember[]> {
  const firestore = getDatabase();

  const membersQuery = query(
    collection(firestore, MEMBERS_COLLECTION),
    where("organizationId", "==", organizationId)
  );

  const snapshot = await getDocs(membersQuery);

  return snapshot.docs.map((memberDocument) => ({
    ...(memberDocument.data() as OrganizationMember),
    id: memberDocument.id,
  }));
}

export async function getUserPlanPreferences(
  userId: string
): Promise<UserPlanPreferences | null> {
  const firestore = getDatabase();

  const preferencesQuery = query(
    collection(firestore, PREFERENCES_COLLECTION),
    where("userId", "==", userId)
  );

  const snapshot = await getDocs(preferencesQuery);

  if (snapshot.empty) {
    return null;
  }

  const document = snapshot.docs[0];

  return {
    ...(document.data() as UserPlanPreferences),
    id: document.id,
  };
}

export async function saveUserPlanPreferences(
  userId: string,
  preferences: Pick<
    UserPlanPreferences,
    | "subscriptionPlan"
    | "personalMode"
    | "businessMode"
    | "activeOrganizationId"
  >
): Promise<UserPlanPreferences> {
  const firestore = getDatabase();
  const existing = await getUserPlanPreferences(userId);
  const now = new Date().toISOString();

  if (existing) {
    await updateDoc(
      doc(
        firestore,
        PREFERENCES_COLLECTION,
        existing.id
      ),
      {
        ...preferences,
        updatedAt: now,
      }
    );

    return {
      ...existing,
      ...preferences,
      updatedAt: now,
    };
  }

  const payload = {
    userId,
    ...preferences,
    createdAt: now,
    updatedAt: now,
    serverCreatedAt: serverTimestamp(),
  };

  const preferenceReference = await addDoc(
    collection(firestore, PREFERENCES_COLLECTION),
    payload
  );

  return {
    id: preferenceReference.id,
    userId,
    ...preferences,
    createdAt: now,
    updatedAt: now,
  };
}