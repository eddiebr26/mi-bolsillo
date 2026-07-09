export interface NotificationItem {
  id: string;
  createdAt: string;
  updatedAt: string;
  ownerId: string;
  title: string;
  message: string;
  read: boolean;
  type: string;
}
