import { NotificationItem, NotificationPreferences } from '@/types/notification';
import { simulateLatency, wrapResponse, ApiResponse, IS_MOCK_MODE, apiFetch } from './apiClient';

const PREFS_STORAGE = 'fmc_notif_prefs';

const DEFAULT_PREFS: NotificationPreferences = {
  emailAlerts: true,
  smsAlerts: false,
  pushNotifications: true,
  statusChanges: true,
  emergencyAlertsOnly: false,
  quietHoursEnabled: true,
  quietHoursStart: '22:00',
  quietHoursEnd: '07:00',
};

class NotificationService {
  private notifications: NotificationItem[] = [];

  async getNotifications(): Promise<ApiResponse<NotificationItem[]>> {
    if (!IS_MOCK_MODE) {
      try {
        return await apiFetch<NotificationItem[]>('/notifications');
      } catch (e) {
        console.warn('Backend notifications fetch failed, returning clean empty array', e);
      }
    }

    await simulateLatency(120);
    return wrapResponse(this.notifications);
  }

  async markAsRead(id: string): Promise<ApiResponse<boolean>> {
    if (!IS_MOCK_MODE) {
      try {
        await apiFetch(`/notifications/${id}/read`, { method: 'PATCH' });
      } catch (e) {
        console.warn('Backend mark read failed, updating local', e);
      }
    }

    const item = this.notifications.find((n) => n.id === id);
    if (item) item.isRead = true;
    return wrapResponse(true);
  }

  async markAllAsRead(): Promise<ApiResponse<boolean>> {
    if (!IS_MOCK_MODE) {
      try {
        await apiFetch('/notifications/mark-all-read', { method: 'PATCH' });
      } catch (e) {
        console.warn('Backend mark all read failed, updating local', e);
      }
    }

    this.notifications.forEach((n) => (n.isRead = true));
    return wrapResponse(true);
  }

  async getUnreadCount(): Promise<number> {
    if (!IS_MOCK_MODE) {
      try {
        const res = await apiFetch<{ count: number }>('/notifications/unread-count');
        return res.data.count;
      } catch (e) {
        // Fallback
      }
    }
    return this.notifications.filter((n) => !n.isRead).length;
  }

  async getPreferences(): Promise<ApiResponse<NotificationPreferences>> {
    await simulateLatency(80);
    try {
      const raw = localStorage.getItem(PREFS_STORAGE);
      if (raw) return wrapResponse(JSON.parse(raw));
    } catch (e) {
      console.error(e);
    }
    return wrapResponse(DEFAULT_PREFS);
  }

  async updatePreferences(prefs: NotificationPreferences): Promise<ApiResponse<NotificationPreferences>> {
    await simulateLatency(100);
    localStorage.setItem(PREFS_STORAGE, JSON.stringify(prefs));
    return wrapResponse(prefs, 'Preferences updated successfully.');
  }

  savePreferences(prefs: NotificationPreferences): Promise<ApiResponse<NotificationPreferences>> {
    return this.updatePreferences(prefs);
  }
}

export const notificationService = new NotificationService();
