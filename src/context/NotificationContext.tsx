import React, { createContext, useContext, useEffect, useState } from 'react';
import { NotificationItem, NotificationPreferences } from '@/types/notification';
import { notificationService } from '@/services/notificationService';

interface NotificationContextType {
  notifications: NotificationItem[];
  unreadCount: number;
  urgentCount: number;
  preferences: NotificationPreferences | null;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  updatePreferences: (prefs: NotificationPreferences) => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);

  const fetchAll = async () => {
    const res = await notificationService.getNotifications();
    setNotifications(res.data);
    const prefRes = await notificationService.getPreferences();
    setPreferences(prefRes.data);
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const markAsRead = async (id: string) => {
    await notificationService.markAsRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const markAllAsRead = async () => {
    await notificationService.markAllAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const updatePreferences = async (prefs: NotificationPreferences) => {
    const res = await notificationService.savePreferences(prefs);
    setPreferences(res.data);
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const urgentCount = notifications.filter((n) => !n.isRead && (n.priority === 'urgent' || n.priority === 'high')).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        urgentCount,
        preferences,
        markAsRead,
        markAllAsRead,
        refreshNotifications: fetchAll,
        updatePreferences,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotifications must be used within NotificationProvider');
  return context;
}
