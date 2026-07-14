export type SubscriptionPlan =
  | "personal"
  | "business";

export type PersonalInterfaceMode =
  | "classic"
  | "premium"
  | "copilot";

export type BusinessInterfaceMode =
  | "dashboard"
  | "crm"
  | "finance"
  | "admin";

export type OrganizationStatus =
  | "active"
  | "suspended"
  | "archived";

export type OrganizationRole =
  | "owner"
  | "admin"
  | "finance"
  | "sales"
  | "viewer";

export type OrganizationMemberStatus =
  | "invited"
  | "active"
  | "disabled";

export interface Organization {
  id: string;

  name: string;
  legalName: string;
  taxId: string;

  email: string;
  phone: string;

  country: string;
  currency: "DOP" | "USD";

  ownerId: string;

  plan: SubscriptionPlan;
  status: OrganizationStatus;

  createdAt: string;
  updatedAt: string;
}

export interface OrganizationMember {
  id: string;

  organizationId: string;
  userId: string;

  name: string;
  email: string;

  role: OrganizationRole;
  status: OrganizationMemberStatus;

  invitedBy: string;

  createdAt: string;
  updatedAt: string;
}

export interface UserPlanPreferences {
  id: string;
  userId: string;

  subscriptionPlan: SubscriptionPlan;

  personalMode: PersonalInterfaceMode;
  businessMode: BusinessInterfaceMode;

  activeOrganizationId: string | null;

  createdAt: string;
  updatedAt: string;
}