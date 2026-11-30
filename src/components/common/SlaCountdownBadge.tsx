import React, { useState, useEffect } from 'react';
import { Clock, AlertTriangle, PauseCircle, ShieldAlert } from 'lucide-react';

interface SlaCountdownBadgeProps {
  resolutionDeadline?: string;
  nextEscalationDeadline?: string;
  isEscalated?: boolean;
  escalationLevel?: number;
  isSlaPaused?: boolean;
  slaPauseReason?: string;
  compact?: boolean;
}

export const SlaCountdownBadge: React.FC<SlaCountdownBadgeProps> = ({
  resolutionDeadline,
  nextEscalationDeadline,
  isEscalated,
  escalationLevel = 0,
  isSlaPaused,
  slaPauseReason,
  compact = false,
}) => {
  const [timeLeft, setTimeLeft] = useState<{
    hours: number;
    minutes: number;
    isOverdue: boolean;
    totalHoursLeft: number;
  } | null>(null);

  useEffect(() => {
    if (!resolutionDeadline) return;

    const calculateTime = () => {
      const now = new Date().getTime();
      const target = new Date(resolutionDeadline).getTime();
      const diffMs = target - now;

      if (diffMs <= 0) {
        const overdueHours = Math.abs(Math.floor(diffMs / (1000 * 60 * 60)));
        const overdueMins = Math.abs(Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60)));
        setTimeLeft({
          hours: overdueHours,
          minutes: overdueMins,
          isOverdue: true,
          totalHoursLeft: -overdueHours,
        });
      } else {
        const hours = Math.floor(diffMs / (1000 * 60 * 60));
        const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        setTimeLeft({
          hours,
          minutes,
          isOverdue: false,
          totalHoursLeft: hours + minutes / 60,
        });
      }
    };

    calculateTime();
    const interval = setInterval(calculateTime, 60000); // Re-calculate every minute
    return () => clearInterval(interval);
  }, [resolutionDeadline]);

  if (isSlaPaused) {
    return (
      <div
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-700`}
        title={`SLA Paused: ${slaPauseReason || 'Site ground condition verified'}`}
      >
        <PauseCircle className="w-3.5 h-3.5 shrink-0" />
        <span>SLA Paused</span>
        {!compact && slaPauseReason && (
          <span className="hidden sm:inline text-[11px] font-normal truncate max-w-[120px]">
            ({slaPauseReason})
          </span>
        )}
      </div>
    );
  }

  if (!timeLeft) {
    if (isEscalated) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
          <ShieldAlert className="w-3.5 h-3.5" />
          Escalated Level {escalationLevel}
        </span>
      );
    }
    return null;
  }

  // Overdue state
  if (timeLeft.isOverdue) {
    return (
      <div
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 dark:bg-red-950/80 dark:text-red-300 border border-red-300 dark:border-red-800 animate-pulse"
        title="Ticket has exceeded SLA resolution timeframe and triggered escalation review"
      >
        <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-red-600" />
        <span>
          Overdue by {timeLeft.hours}h {timeLeft.minutes}m
        </span>
        {isEscalated && (
          <span className="ml-1 px-1.5 py-0.2 rounded bg-red-600 text-white text-[10px]">
            L{escalationLevel}
          </span>
        )}
      </div>
    );
  }

  // Warning state (< 4 hours remaining)
  if (timeLeft.totalHoursLeft < 4) {
    return (
      <div
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-100 text-orange-800 dark:bg-orange-950/80 dark:text-orange-300 border border-orange-300 dark:border-orange-800"
        title="Approaching SLA deadline"
      >
        <Clock className="w-3.5 h-3.5 shrink-0 text-orange-600" />
        <span>
          {timeLeft.hours}h {timeLeft.minutes}m SLA left
        </span>
      </div>
    );
  }

  // Normal compliant state
  return (
    <div
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
      title={`Target resolution deadline: ${new Date(resolutionDeadline!).toLocaleString()}`}
    >
      <Clock className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
      <span>
        {timeLeft.hours}h {timeLeft.minutes}m remaining
      </span>
      {isEscalated && (
        <span className="px-1.5 py-0.2 rounded bg-amber-200 text-amber-900 text-[10px] font-bold">
          L{escalationLevel}
        </span>
      )}
    </div>
  );
};
