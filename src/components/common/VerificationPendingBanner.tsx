import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { Clock, ShieldAlert, CheckCircle, FileText, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const VerificationPendingBanner: React.FC = () => {
  const { user } = useAuth();

  if (!user || user.verificationStatus !== 'pending') return null;

  return (
    <div className="bg-amber-50 dark:bg-amber-950/60 border-b border-amber-200 dark:border-amber-900/60 p-4">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-900/80 text-amber-700 dark:text-amber-200 shrink-0">
            <Clock className="w-5 h-5 animate-spin-slow" />
          </div>
          <div>
            <h4 className="font-bold text-amber-900 dark:text-amber-100 text-sm flex items-center gap-2">
              <span>Department Verification Pending:</span>
              <span className="font-normal text-amber-700 dark:text-amber-300">
                {user.roleLabel}
              </span>
            </h4>
            <p className="text-amber-800 dark:text-amber-200 mt-0.5 leading-relaxed">
              Your credentials (Proof: <strong>{user.idProofType}</strong>) have been submitted to the Zonal Municipal Administration. To safeguard civic data integrity, full field dispatch and status sign-off access will activate once verified by a Department Super Admin.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/profile"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold shadow-xs transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Check Approval Status</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
