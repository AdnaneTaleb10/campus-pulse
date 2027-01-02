export type NotificationType = "application" | "inquiry" | "system";

export type Notification = {
  id: number;
  title: string;
  message: string;
  type: NotificationType;
  createdAt: string;
  read: boolean;
  departmentId: number | null;
};
