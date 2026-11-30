import React, { useState } from 'react';
import { useNotifications } from '@/context/NotificationContext';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/context/ThemeContext';
import { Button } from '@/components/common/Button';
import { NotificationPreferences } from '@/types/notification';
import {
  Bell,
  Globe,
  Moon,
  Sun,
  Shield,
  Clock,
  CheckCircle2,
  Lock,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { preferences, updatePreferences } = useNotifications();
  const { language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  const [prefs, setPrefs] = useState<NotificationPreferences>(
    preferences || {
      emailAlerts: true,
      smsAlerts: false,
      pushNotifications: true,
      statusChanges: true,
      emergencyAlertsOnly: false,
      quietHoursEnabled: true,
      quietHoursStart: '22:00',
      quietHoursEnd: '07:00',
    }
  );

  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updatePreferences(prefs);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
          Platform Settings & Privacy
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Configure notification dispatch channels, quiet hours, UI language, and location privacy options.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Notification Preferences */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Bell className="w-5 h-5 text-civic-600" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Notification Channels & Alert Rules
            </h2>
          </div>

          <div className="space-y-3 text-xs">
            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 cursor-pointer">
              <div>
                <span className="font-bold text-slate-800 dark:text-slate-200 block">
                  Report Status Change Alerts
                </span>
                <span className="text-[11px] text-slate-400">
                  Notify me when my filed complaint is triaged, assigned, or marked resolved.
                </span>
              </div>
              <input
                type="checkbox"
                checked={prefs.statusChanges}
                onChange={(e) => setPrefs({ ...prefs, statusChanges: e.target.checked })}
                className="w-4 h-4 rounded text-civic-600 focus:ring-civic-500"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 cursor-pointer">
              <div>
                <span className="font-bold text-slate-800 dark:text-slate-200 block">
                  Emergency Weather & Disaster Bulletins Only
                </span>
                <span className="text-[11px] text-slate-400">
                  Filter out general advisories and only receive high-priority municipal alerts.
                </span>
              </div>
              <input
                type="checkbox"
                checked={prefs.emergencyAlertsOnly}
                onChange={(e) => setPrefs({ ...prefs, emergencyAlertsOnly: e.target.checked })}
                className="w-4 h-4 rounded text-civic-600 focus:ring-civic-500"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 cursor-pointer">
              <div>
                <span className="font-bold text-slate-800 dark:text-slate-200 block">
                  Quiet Hours (No Non-Critical Sounds)
                </span>
                <span className="text-[11px] text-slate-400">
                  Mute routine status updates between 10:00 PM and 7:00 AM.
                </span>
              </div>
              <input
                type="checkbox"
                checked={prefs.quietHoursEnabled}
                onChange={(e) => setPrefs({ ...prefs, quietHoursEnabled: e.target.checked })}
                className="w-4 h-4 rounded text-civic-600 focus:ring-civic-500"
              />
            </label>
          </div>
        </div>

        {/* Display & Language */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <Globe className="w-5 h-5 text-teal-600" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Language & Accessibility
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-2">
              <span className="font-bold text-slate-800 dark:text-slate-200 block">
                Preferred Interface Language
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={language === 'en' ? 'primary' : 'outline'}
                  onClick={() => setLanguage('en')}
                >
                  English
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={language === 'hi' ? 'primary' : 'outline'}
                  onClick={() => setLanguage('hi')}
                >
                  हिन्दी (Hindi)
                </Button>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-2">
              <span className="font-bold text-slate-800 dark:text-slate-200 block">
                Visual Theme
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={theme === 'light' ? 'primary' : 'outline'}
                  leftIcon={<Sun className="w-3.5 h-3.5" />}
                  onClick={() => theme !== 'light' && toggleTheme()}
                >
                  Light Mode
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={theme === 'dark' ? 'primary' : 'outline'}
                  leftIcon={<Moon className="w-3.5 h-3.5" />}
                  onClick={() => theme !== 'dark' && toggleTheme()}
                >
                  Dark Mode
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Save Bar */}
        <div className="flex items-center justify-between pt-2">
          {saved ? (
            <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1.5 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4" /> Preferences saved successfully!
            </span>
          ) : (
            <span className="text-xs text-slate-400">Settings persist in local browser storage.</span>
          )}
          <Button type="submit" variant="primary">
            Save Preferences
          </Button>
        </div>
      </form>
    </div>
  );
};
