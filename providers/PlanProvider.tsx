"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { useAuth } from "@/hooks/useAuth";

import {
  getUserPlanPreferences,
  listUserOrganizations,
  saveUserPlanPreferences,
} from "@/services/organizations";

import type {
  BusinessInterfaceMode,
  Organization,
  PersonalInterfaceMode,
  SubscriptionPlan,
  UserPlanPreferences,
} from "@/types/organization";

type PlanContextValue = {
  loading: boolean;

  preferences: UserPlanPreferences | null;
  organizations: Organization[];

  subscriptionPlan: SubscriptionPlan;
  personalMode: PersonalInterfaceMode;
  businessMode: BusinessInterfaceMode;

  activeOrganizationId: string | null;
  activeOrganization: Organization | null;

  setSubscriptionPlan: (
    plan: SubscriptionPlan
  ) => Promise<void>;

  setPersonalMode: (
    mode: PersonalInterfaceMode
  ) => Promise<void>;

  setBusinessMode: (
    mode: BusinessInterfaceMode
  ) => Promise<void>;

  setActiveOrganization: (
    organizationId: string | null
  ) => Promise<void>;

  refreshPlan: () => Promise<void>;
};

export const PlanContext =
  createContext<PlanContextValue | null>(null);

const defaultPreferences = {
  subscriptionPlan: "personal" as const,
  personalMode: "premium" as const,
  businessMode: "dashboard" as const,
  activeOrganizationId: null,
};

export function PlanProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);

  const [preferences, setPreferences] =
    useState<UserPlanPreferences | null>(null);

  const [organizations, setOrganizations] =
    useState<Organization[]>([]);

  const loadPlan = useCallback(async () => {
    if (!user) {
      setPreferences(null);
      setOrganizations([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const [
        storedPreferences,
        userOrganizations,
      ] = await Promise.all([
        getUserPlanPreferences(user.uid),
        listUserOrganizations(user.uid),
      ]);

      setOrganizations(userOrganizations);

      if (storedPreferences) {
        setPreferences(storedPreferences);
      } else {
        const createdPreferences =
          await saveUserPlanPreferences(
            user.uid,
            defaultPreferences
          );

        setPreferences(createdPreferences);
      }
    } catch (error) {
      console.error(
        "No se pudo cargar el plan del usuario:",
        error
      );

      setPreferences({
        id: "local-preferences",
        userId: user.uid,
        ...defaultPreferences,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadPlan();
  }, [loadPlan]);

  const persistPreferences = useCallback(
    async (
      changes: Partial<
        Pick<
          UserPlanPreferences,
          | "subscriptionPlan"
          | "personalMode"
          | "businessMode"
          | "activeOrganizationId"
        >
      >
    ) => {
      if (!user) {
        return;
      }

      const current = preferences ?? {
        id: "temporary",
        userId: user.uid,
        ...defaultPreferences,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const nextValues = {
        subscriptionPlan:
          changes.subscriptionPlan ??
          current.subscriptionPlan,

        personalMode:
          changes.personalMode ??
          current.personalMode,

        businessMode:
          changes.businessMode ??
          current.businessMode,

        activeOrganizationId:
          changes.activeOrganizationId !== undefined
            ? changes.activeOrganizationId
            : current.activeOrganizationId,
      };

      setPreferences({
        ...current,
        ...nextValues,
        updatedAt: new Date().toISOString(),
      });

      try {
        const saved =
          await saveUserPlanPreferences(
            user.uid,
            nextValues
          );

        setPreferences(saved);
      } catch (error) {
        console.error(
          "No se pudieron guardar las preferencias:",
          error
        );

        await loadPlan();

        throw error;
      }
    },
    [user, preferences, loadPlan]
  );

  const setSubscriptionPlan = useCallback(
    async (plan: SubscriptionPlan) => {
      await persistPreferences({
        subscriptionPlan: plan,
      });
    },
    [persistPreferences]
  );

  const setPersonalMode = useCallback(
    async (mode: PersonalInterfaceMode) => {
      await persistPreferences({
        subscriptionPlan: "personal",
        personalMode: mode,
      });
    },
    [persistPreferences]
  );

  const setBusinessMode = useCallback(
    async (mode: BusinessInterfaceMode) => {
      await persistPreferences({
        subscriptionPlan: "business",
        businessMode: mode,
      });
    },
    [persistPreferences]
  );

  const setActiveOrganization = useCallback(
    async (
      organizationId: string | null
    ) => {
      await persistPreferences({
        subscriptionPlan:
          organizationId === null
            ? "personal"
            : "business",

        activeOrganizationId:
          organizationId,
      });
    },
    [persistPreferences]
  );

  const activeOrganization = useMemo(() => {
    if (!preferences?.activeOrganizationId) {
      return null;
    }

    return (
      organizations.find(
        (organization) =>
          organization.id ===
          preferences.activeOrganizationId
      ) ?? null
    );
  }, [
    organizations,
    preferences?.activeOrganizationId,
  ]);

  const value = useMemo<PlanContextValue>(
    () => ({
      loading,

      preferences,
      organizations,

      subscriptionPlan:
        preferences?.subscriptionPlan ??
        "personal",

      personalMode:
        preferences?.personalMode ??
        "premium",

      businessMode:
        preferences?.businessMode ??
        "dashboard",

      activeOrganizationId:
        preferences?.activeOrganizationId ??
        null,

      activeOrganization,

      setSubscriptionPlan,
      setPersonalMode,
      setBusinessMode,
      setActiveOrganization,

      refreshPlan: loadPlan,
    }),
    [
      loading,
      preferences,
      organizations,
      activeOrganization,
      setSubscriptionPlan,
      setPersonalMode,
      setBusinessMode,
      setActiveOrganization,
      loadPlan,
    ]
  );

  return (
    <PlanContext.Provider value={value}>
      {children}
    </PlanContext.Provider>
  );
}