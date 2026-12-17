export type NotificationType = 'membership' | 'payment' | 'appointment' | 'workout' | 'announcement' | 'general';

export type AppNotification = {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  createdAt: string;
  readAt: string | null;
  /** In-app path to open; validated against an allowlist before navigating. */
  link: string | null;
};
