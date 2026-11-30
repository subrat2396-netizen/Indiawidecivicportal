import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/common/Button';
import { ShieldAlert, ArrowLeft, UserCheck } from 'lucide-react';

export const AccessDeniedPage: React.FC = () => {
  const { user, switchDemoRole } = useAuth();

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-8 text-center space-y-5">
        <div className="w-16 h-16 rounded-3xl bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-300 flex items-center justify-center mx-auto shadow-inner">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Access Restricted
          </h1>
          <p className="text-xs text-slate-500 leading-relaxed">
            This administrative screen requires authorized department credentials. Your active persona is currently{' '}
            <strong className="text-slate-800 dark:text-slate-200">{user?.roleLabel || 'Citizen'}</strong>.
          </p>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-left space-y-1.5">
          <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
            <UserCheck className="w-4 h-4 text-civic-600" /> Demo Quick Action:
          </span>
          <p className="text-slate-500 text-[11px]">
            To test this restricted dashboard, switch to an authorized demo persona:
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              onClick={() => switchDemoRole('officer')}
              className="px-2.5 py-1 rounded bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 text-[11px] font-semibold hover:bg-purple-200"
            >
              Switch to Officer
            </button>
            <button
              onClick={() => switchDemoRole('super_admin')}
              className="px-2.5 py-1 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 text-[11px] font-semibold hover:bg-emerald-200"
            >
              Switch to Super Admin
            </button>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-center gap-3">
          <Link to="/">
            <Button variant="outline" size="md" leftIcon={<ArrowLeft className="w-4 h-4" />}>
              Back to Home
            </Button>
          </Link>
          <Link to="/dashboard">
            <Button variant="primary" size="md">
              Go to Citizen Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
