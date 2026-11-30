import React from 'react';
import { Link } from 'react-router-dom';
import { CivicReport } from '@/types/report';
import {
  getStatusBadgeConfig,
  getSeverityBadgeConfig,
  getCategoryInfo,
  formatRelativeTime,
} from '@/utils/formatters';
import { useAuth } from '@/context/AuthContext';
import { upvoteService } from '@/services/upvoteService';
import {
  ThumbsUp,
  MapPin,
  Clock,
  ArrowRight,
  Shield,
  Layers,
  CheckCircle2,
} from 'lucide-react';
import { cn } from '@/utils/cn';

interface ProblemCardProps {
  report: CivicReport;
  onUpvoteToggle?: (reportId: string, newCount: number, hasUpvoted: boolean) => void;
  compact?: boolean;
}

export const ProblemCard: React.FC<ProblemCardProps> = ({
  report,
  onUpvoteToggle,
  compact = false,
}) => {
  const statusConfig = getStatusBadgeConfig(report.status);
  const severityConfig = getSeverityBadgeConfig(report.severity);
  const categoryInfo = getCategoryInfo(report.category);

  const [upvotes, setUpvotes] = React.useState(report.upvotesCount);
  const [hasUpvoted, setHasUpvoted] = React.useState(!!report.hasUserUpvoted);
  const [isUpvoting, setIsUpvoting] = React.useState(false);

  const handleUpvote = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isUpvoting) return;

    setIsUpvoting(true);
    // Optimistic UI update
    const nextUpvoted = !hasUpvoted;
    const nextCount = nextUpvoted ? upvotes + 1 : Math.max(0, upvotes - 1);
    setHasUpvoted(nextUpvoted);
    setUpvotes(nextCount);

    try {
      const res = await upvoteService.toggleUpvote(report.id);
      setHasUpvoted(res.data.hasUpvoted);
      setUpvotes(res.data.newCount);
      if (onUpvoteToggle) {
        onUpvoteToggle(report.id, res.data.newCount, res.data.hasUpvoted);
      }
    } catch {
      // Rollback
      setHasUpvoted(hasUpvoted);
      setUpvotes(upvotes);
    } finally {
      setIsUpvoting(false);
    }
  };

  return (
    <div className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-civic-hover transition-all flex flex-col overflow-hidden w-full min-w-0">
      {/* Thumbnail or Category Banner */}
      <div className="relative h-44 w-full bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0">
        {report.mediaUrls && report.mediaUrls.length > 0 ? (
          <img
            src={report.mediaUrls[0]}
            alt={report.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 bg-slate-100 dark:bg-slate-800/80">
            <Layers className="w-8 h-8 mb-1" />
            <span className="text-xs">No Photo Uploaded</span>
          </div>
        )}

        {/* Status Badge */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span
            className={cn(
              'text-xs px-2.5 py-1 rounded-full font-semibold border flex items-center gap-1.5 backdrop-blur-md shadow-xs',
              statusConfig.color
            )}
          >
            <span className={cn('w-1.5 h-1.5 rounded-full', statusConfig.dot)} />
            {statusConfig.label}
          </span>
        </div>

        {/* Severity Badge */}
        <div className="absolute top-3 right-3">
          <span
            className={cn(
              'text-[11px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider border shadow-xs',
              severityConfig.color
            )}
          >
            {severityConfig.label}
          </span>
        </div>

        {/* Ticket ID chip */}
        <div className="absolute bottom-2 left-3 bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-mono px-2 py-0.5 rounded">
          #{report.ticketNumber}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3 min-w-0">
        <div className="space-y-2 min-w-0">
          {/* Category & Date */}
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-2 min-w-0">
            <span className="font-semibold text-civic-700 dark:text-civic-400 flex items-center gap-1 truncate min-w-0">
              {categoryInfo.label}
            </span>
            <span className="flex items-center gap-1 shrink-0">
              <Clock className="w-3 h-3 text-slate-400" />
              {formatRelativeTime(report.createdAt)}
            </span>
          </div>

          {/* Title */}
          <Link to={`/reports/${report.id}`} className="block min-w-0">
            <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white line-clamp-2 group-hover:text-civic-600 dark:group-hover:text-civic-400 transition-colors leading-snug break-words">
              {report.title}
            </h3>
          </Link>

          {/* Description (if not compact) */}
          {!compact && (
            <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed break-words">
              {report.description}
            </p>
          )}

          {/* Location & Landmark */}
          <div className="flex items-start gap-1.5 text-xs text-slate-500 dark:text-slate-400 pt-1 min-w-0">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
            <span className="line-clamp-1 break-words min-w-0 flex-1">
              {report.location.locality ? `${report.location.locality}, ` : ''}{report.location.city}
              {report.location.district && report.location.district !== report.location.city
                ? ` (${report.location.district} Dist.)`
                : ''}
              {report.location.landmark && ` • Near ${report.location.landmark}`}
            </span>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 flex-wrap min-w-0">
          {/* Upvote Button */}
          <button
            onClick={handleUpvote}
            disabled={isUpvoting}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
              hasUpvoted
                ? 'bg-civic-600 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
            )}
            title="Upvote this problem to increase municipal resolution priority"
          >
            <ThumbsUp
              className={cn(
                'w-3.5 h-3.5 transition-transform',
                hasUpvoted && 'scale-110 fill-white'
              )}
            />
            <span>{upvotes}</span>
            <span className="hidden sm:inline font-normal">
              {upvotes === 1 ? 'upvote' : 'upvotes'}
            </span>
          </button>

          {/* View Details Link */}
          <Link
            to={`/reports/${report.id}`}
            className="text-xs font-semibold text-civic-700 dark:text-civic-400 hover:text-civic-800 flex items-center gap-1 group/btn"
          >
            <span>View Ticket</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
};
