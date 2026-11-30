import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { Clock, KeyRound, ArrowRight } from 'lucide-react';

export const SessionExpiredPage: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-8 text-center space-y-5">
        <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-300 flex items-center justify-center mx-auto shadow-inner">
          <Clock className="w-8 h-8" />
        </div>

        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Session Expired
          </h1>
          <p className="text-xs text-slate-500 leading-relaxed">
            Your secure login session has expired due to 30 minutes of inactivity. Please re-authenticate to continue managing civic reports.
          </p>
        </div>

        <div className="pt-2">
          <Link to="/login">
            <Button variant="primary" size="lg" className="w-full" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Sign In Again
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
