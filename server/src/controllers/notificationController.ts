import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { sendSuccess, sendError } from '../utils/response';

export class NotificationController {
  static async getNotifications(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    const notifications = await prisma.notification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    const formatted = notifications.map((n) => ({
      id: n.id,
      type: n.type,
      title: n.title,
      message: n.message,
      priority: n.priority,
      isRead: n.isRead,
      targetUrl: n.targetUrl,
      timestamp: n.createdAt.toISOString(),
      metadata: n.metadataJson ? JSON.parse(n.metadataJson) : undefined,
    }));

    return sendSuccess(res, formatted);
  }

  static async getUnreadCount(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    const count = await prisma.notification.count({
      where: { userId: req.user.id, isRead: false },
    });

    return sendSuccess(res, { count });
  }

  static async markAsRead(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    const { id } = req.params;
    await prisma.notification.updateMany({
      where: { id, userId: req.user.id },
      data: { isRead: true },
    });

    return sendSuccess(res, true, 'Notification marked as read');
  }

  static async markAllAsRead(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    await prisma.notification.updateMany({
      where: { userId: req.user.id, isRead: false },
      data: { isRead: true },
    });

    return sendSuccess(res, true, 'All notifications marked as read');
  }

  static async getPreferences(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    let pref = await prisma.notificationPreference.findUnique({
      where: { userId: req.user.id },
    });

    if (!pref) {
      pref = await prisma.notificationPreference.create({
        data: { userId: req.user.id },
      });
    }

    return sendSuccess(res, pref);
  }

  static async updatePreferences(req: Request, res: Response) {
    if (!req.user) return sendError(res, 'Authentication required', 401);

    const data = req.body;
    const updated = await prisma.notificationPreference.upsert({
      where: { userId: req.user.id },
      update: data,
      create: { ...data, userId: req.user.id },
    });

    return sendSuccess(res, updated, 'Notification preferences updated');
  }
}
