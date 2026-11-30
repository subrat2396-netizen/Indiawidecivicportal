import React from 'react';
import { Link } from 'react-router-dom';
import { useNotifications } from '@/context/NotificationContext';
import { Button } from '@/components/common/Button';
import { formatRelativeTime } from '@/utils/formatters';
import {
  Bell,
  CheckCheck,
  AlertTriangle,
  RotateCcw,
  Newspaper,
  CheckCircle2,
  Clock,
  ShieldCheck,
  ArrowRight,
  Settings,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export const NotificationsPage: React.FC = () => {
  const { notifications, markAsRead, markAllAsRead, unreadCount } = useNotifications();

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'official_emergency_notice':
        return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 'report_status_change':
        return <Clock className="w-5 h-5 text-blue-600" />;
      case 'report_upvote':
        return <CheckCircle2 className="w-5 h-5 text-emerald-600" />;
      case 'reopening_requested':
        return <RotateCcw className="w-5 h-5 text-orange-600" />;
      case 'city_news_alert':
        return <Newspaper className="w-5 h-5 text-teal-600" />;
      default:
        return <Bell className="w-5 h-5 text-civic-600" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-civic-100 dark:bg-civic-950 text-civic-700 dark:text-civic-300">
              <Bell className="w-5 h-5" />
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Civic Notification Center
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time updates regarding your filed grievances, neighborhood alerts, and official city bulletins.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {unreadCount > 0 && (
            <Button
              size="sm"
              variant="outline"
              leftIcon={<CheckCheck className="w-4 h-4 text-emerald-600" />}
              onClick={markAllAsRead}
            >
              Mark All as Read ({unreadCount})
            </Button>
          )}

          <Link to="/settings">
            <Button size="sm" variant="ghost" leftIcon={<Settings className="w-3.5 h-3.5" />}>
              Preferences
            </Button>
          </Link>
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {notifications.length === 0 ? (
          <div className="p-12 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <Bell className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">No New Notifications</h3>
            <p className="text-xs text-slate-400 mt-1">You are all caught up on municipal updates.</p>
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => markAsRead(n.id)}
              className={cn(
                'p-4 rounded-2xl border transition-all flex items-start justify-between gap-4 cursor-pointer text-xs',
                n.isRead
                  ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  : 'bg-civic-50/60 dark:bg-civic-950/40 border-civic-200 dark:border-civic-800 shadow-xs'
              )}
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shrink-0 shadow-2xs">
                  {getNotificationIcon(n.type)}
                </div>

                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">
                      {n.title}
                    </span>
                    {!n.isRead && (
                      <span className="w-2 h-2 rounded-full bg-civic-600" />
                    )}
                    {n.priority === 'urgent' && (
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-red-100 text-red-800 animate-pulse">
                        Urgent
                      </span>
                    )}
                  </div>

                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    {n.message}
                  </p>

                  <span className="text-[10px] text-slate-400 block pt-0.5">
                    {formatRelativeTime(n.timestamp)}
                  </span>
                </div>
              </div>

              {n.targetUrl && (
                <Link
                  to={n.targetUrl}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs transition-colors shrink-0 flex items-center gap-1"
                >
                  <span>Inspect</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
