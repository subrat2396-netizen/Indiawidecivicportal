export type NotificationType =
  | 'report_status_change'
  | 'report_assignment'
  | 'report_upvote'
  | 'reopening_requested'
  | 'city_news_alert'
  | 'official_emergency_notice'
  | 'verification_update';

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  targetUrl?: string;
  metadata?: {
    reportId?: string;
    ticketNumber?: string;
    city?: string;
    status?: string;
    newsId?: string;
  };
}

export interface NotificationPreferences {
  emailAlerts: boolean;
  smsAlerts: boolean;
  pushNotifications: boolean;
  statusChanges: boolean;
  emergencyAlertsOnly: boolean;
  quietHoursEnabled: boolean;
  quietHoursStart: string; // "22:00"
  quietHoursEnd: string;   // "07:00"
}
