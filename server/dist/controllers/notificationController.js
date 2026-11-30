"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationController = void 0;
const prisma_1 = require("../config/prisma");
const response_1 = require("../utils/response");
class NotificationController {
    static async getNotifications(req, res) {
        if (!req.user)
            return (0, response_1.sendError)(res, 'Authentication required', 401);
        const notifications = await prisma_1.prisma.notification.findMany({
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
        return (0, response_1.sendSuccess)(res, formatted);
    }
    static async markAsRead(req, res) {
        if (!req.user)
            return (0, response_1.sendError)(res, 'Authentication required', 401);
        const { id } = req.params;
        await prisma_1.prisma.notification.updateMany({
            where: { id, userId: req.user.id },
            data: { isRead: true },
        });
        return (0, response_1.sendSuccess)(res, true, 'Notification marked as read');
    }
    static async markAllAsRead(req, res) {
        if (!req.user)
            return (0, response_1.sendError)(res, 'Authentication required', 401);
        await prisma_1.prisma.notification.updateMany({
            where: { userId: req.user.id, isRead: false },
            data: { isRead: true },
        });
        return (0, response_1.sendSuccess)(res, true, 'All notifications marked as read');
    }
    static async getPreferences(req, res) {
        if (!req.user)
            return (0, response_1.sendError)(res, 'Authentication required', 401);
        let pref = await prisma_1.prisma.notificationPreference.findUnique({
            where: { userId: req.user.id },
        });
        if (!pref) {
            pref = await prisma_1.prisma.notificationPreference.create({
                data: { userId: req.user.id },
            });
        }
        return (0, response_1.sendSuccess)(res, pref);
    }
    static async updatePreferences(req, res) {
        if (!req.user)
            return (0, response_1.sendError)(res, 'Authentication required', 401);
        const data = req.body;
        const updated = await prisma_1.prisma.notificationPreference.upsert({
            where: { userId: req.user.id },
            update: data,
            create: { ...data, userId: req.user.id },
        });
        return (0, response_1.sendSuccess)(res, updated, 'Notification preferences updated');
    }
}
exports.NotificationController = NotificationController;
