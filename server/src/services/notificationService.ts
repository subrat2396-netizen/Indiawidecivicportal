import { prisma } from '../config/prisma';

export interface CreateNotificationParams {
  userId: string;
  type: string; // 'assignment' | 'escalation' | 'sla_warning' | 'extension_request' | 'extension_approved' | 'extension_rejected' | 'verification' | 'reopened' | 'resolved'
  title: string;
  message: string;
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  targetUrl?: string;
  metadata?: any;
}

export class NotificationService {
  /**
   * Creates an in-app notification for a citizen, worker, supervisor, or officer.
   */
  static async send(params: CreateNotificationParams): Promise<any> {
    try {
      const notification = await prisma.notification.create({
        data: {
          userId: params.userId,
          type: params.type,
          title: params.title,
          message: params.message,
          priority: params.priority || 'normal',
          targetUrl: params.targetUrl,
          metadataJson: params.metadata ? JSON.stringify(params.metadata) : null,
          isRead: false,
        },
      });

      return notification;
    } catch (err) {
      console.warn('Notification dispatch note:', err);
      return null;
    }
  }

  /**
   * Dispatches notifications to multiple users in bulk.
   */
  static async sendBulk(notifications: CreateNotificationParams[]): Promise<void> {
    for (const item of notifications) {
      await this.send(item);
    }
  }
}
