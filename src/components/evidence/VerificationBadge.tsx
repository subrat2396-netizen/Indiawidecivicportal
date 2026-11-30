import React from 'react';
import { ShieldCheck, Sparkles, AlertTriangle, FileImage, ShieldAlert } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface VerificationBadgeProps {
  isLiveCapture?: boolean;
  verificationStatus?: 'verified' | 'unverified' | 'needs_review' | 'rejected' | 'suspicious' | string;
  className?: string;
  size?: 'sm' | 'md';
}

export const VerificationBadge: React.FC<VerificationBadgeProps> = ({
  isLiveCapture,
  verificationStatus = 'unverified',
  className,
  size = 'sm',
}) => {
  const isSm = size === 'sm';

  if (isLiveCapture && verificationStatus === 'verified') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1 font-semibold rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30',
          isSm ? 'text-[11px] px-2 py-0.5' : 'text-xs px-2.5 py-1',
          className
        )}
      >
        <ShieldCheck className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
        Verified Live Camera
      </span>
    );
  }

  if (verificationStatus === 'needs_review') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1 font-semibold rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30',
          isSm ? 'text-[11px] px-2 py-0.5' : 'text-xs px-2.5 py-1',
          className
        )}
      >
        <AlertTriangle className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
        Needs Officer Review
      </span>
    );
  }

  if (verificationStatus === 'rejected') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1 font-semibold rounded-full bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/30',
          isSm ? 'text-[11px] px-2 py-0.5' : 'text-xs px-2.5 py-1',
          className
        )}
      >
        <ShieldAlert className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
        Evidence Rejected
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 font-normal rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border border-slate-200 dark:border-slate-700',
        isSm ? 'text-[11px] px-2 py-0.5' : 'text-xs px-2.5 py-1',
        className
      )}
    >
      <FileImage className={isSm ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      Gallery Upload (Unverified)
    </span>
  );
};
