import React from 'react';
import { cn } from '@/utils/cn';

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  icon?: React.ReactNode;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  className?: string;
  badge?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtext,
  icon,
  trend,
  className,
  badge,
}) => {
  return (
    <div
      className={cn(
        'p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-2 w-full min-w-0 overflow-hidden',
        className
      )}
    >
      <div className="flex items-center justify-between gap-2 min-w-0">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 break-words flex-1 min-w-0">
          {label}
        </span>
        {icon && (
          <div className="p-2 rounded-xl bg-civic-50 dark:bg-civic-950/80 text-civic-600 dark:text-civic-400 shrink-0">
            {icon}
          </div>
        )}
      </div>

      <div className="space-y-1 min-w-0">
        <div className="flex items-baseline gap-2 flex-wrap min-w-0">
          <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight break-words">
            {value}
          </span>
          {badge && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 shrink-0">
              {badge}
            </span>
          )}
        </div>

        {(subtext || trend) && (
          <div className="flex items-center gap-2 text-xs text-slate-400 flex-wrap min-w-0">
            {trend && (
              <span
                className={cn(
                  'font-semibold shrink-0',
                  trend.isPositive ? 'text-emerald-600' : 'text-rose-600'
                )}
              >
                {trend.value}
              </span>
            )}
            {subtext && <span className="break-words min-w-0">{subtext}</span>}
          </div>
        )}
      </div>
    </div>
  );
};
