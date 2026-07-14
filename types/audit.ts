export type AuditAction =
  | "create"
  | "update"
  | "delete"
  | "approve"
  | "reject"
  | "restore"
  | "login"
  | "logout"
  | "export";

export interface AuditLog {
  id: string;

  organizationId: string;

  userId: string;

  userName: string;

  action: AuditAction;

  entity: string;

  entityId: string;

  entityName: string;

  previousData: Record<string, unknown> | null;

  newData: Record<string, unknown> | null;

  ipAddress?: string;

  userAgent?: string;

  createdAt: string;
}

export interface ActivityLog {
  id: string;

  organizationId: string;

  userId: string;

  description: string;

  createdAt: string;
}