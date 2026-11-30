import React from 'react';
import { CivicReport } from '@/types/report';
import {
  getStatusBadgeConfig,
  getSeverityBadgeConfig,
  getCategoryInfo,
  formatRelativeTime,
  formatDate,
} from '@/utils/formatters';
import { Button } from '@/components/common/Button';
import {
  MapPin,
  Calendar,
  Clock,
  ArrowRight,
  CheckCircle,
  XCircle,
  PlayCircle,
  UploadCloud,
  FileText,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';
import { SlaCountdownBadge } from '@/components/common/SlaCountdownBadge';

interface WorkerTaskCardProps {
  task: CivicReport;
  onAccept?: (reportId: string) => void;
  onDecline?: (reportId: string) => void;
  onOpenProofModal?: (report: CivicReport) => void;
  onOpenBeforeEvidenceModal?: (report: CivicReport) => void;
  onRequestExtension?: (report: CivicReport) => void;
}

export const WorkerTaskCard: React.FC<WorkerTaskCardProps> = ({
  task,
  onAccept,
  onDecline,
  onOpenProofModal,
  onOpenBeforeEvidenceModal,
  onRequestExtension,
}) => {
  const statusConfig = getStatusBadgeConfig(task.status);
  const severityConfig = getSeverityBadgeConfig(task.severity);
  const categoryInfo = getCategoryInfo(task.category);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
      {/* Top Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="font-mono text-[11px] font-bold text-slate-400">
              #{task.ticketNumber}
            </span>
            <span
              className={cn(
                'text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider',
                severityConfig.color
              )}
            >
              {severityConfig.label}
            </span>
            <span
              className={cn(
                'text-[10px] font-semibold px-2 py-0.5 rounded-full border',
                statusConfig.color
              )}
            >
              {statusConfig.label}
            </span>

            <SlaCountdownBadge
              resolutionDeadline={task.slaResolutionDeadline}
              isEscalated={task.isEscalated}
              escalationLevel={task.currentEscalationLevel}
              isSlaPaused={task.isSlaPaused}
              slaPauseReason={task.slaPauseReason}
              compact
            />
          </div>

          <Link to={`/reports/${task.id}`}>
            <h3 className="text-base font-bold text-slate-900 dark:text-white hover:text-civic-600 transition-colors">
              {task.title}
            </h3>
          </Link>
        </div>

        {task.mediaUrls && task.mediaUrls[0] && (
          <img
            src={task.mediaUrls[0]}
            alt={task.title}
            className="w-16 h-16 rounded-xl object-cover border border-slate-200 dark:border-slate-800 shrink-0"
          />
        )}
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
        {task.description}
      </p>

      {/* Task Meta Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-500 pt-1 border-t border-slate-100 dark:border-slate-800/80">
        <div className="flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="truncate">
            {task.location.address} (Ward {task.location.ward})
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>
            Due By: {task.expectedResolutionDate ? formatDate(task.expectedResolutionDate) : 'Within 48h SLA'}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between gap-3 pt-2">
        <Link
          to={`/reports/${task.id}`}
          className="text-xs font-semibold text-civic-600 dark:text-civic-400 hover:underline flex items-center gap-1"
        >
          <span>View Details & Timeline</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>

        <div className="flex items-center gap-2">
          {task.status === 'assigned' && onAccept && onDecline && (
            <>
              <Button
                size="sm"
                variant="outline"
                className="text-rose-600 border-rose-200 hover:bg-rose-50"
                onClick={() => onDecline(task.id)}
              >
                Decline
              </Button>
              <Button
                size="sm"
                variant="primary"
                leftIcon={<PlayCircle className="w-3.5 h-3.5" />}
                onClick={() => onAccept(task.id)}
              >
                Accept & Start Work
              </Button>
            </>
          )}

          {task.status === 'in_progress' && (
            <div className="flex items-center gap-2">
              {onOpenBeforeEvidenceModal && !task.resolutionProof?.beforeImages?.length && (
                <Button
                  size="sm"
                  variant="outline"
                  className="text-amber-600 border-amber-300 dark:border-amber-700 hover:bg-amber-50"
                  onClick={() => onOpenBeforeEvidenceModal(task)}
                >
                  Record Before Proof
                </Button>
              )}
              {onRequestExtension && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onRequestExtension(task)}
                  className="text-slate-600 dark:text-slate-300"
                >
                  Request +Time
                </Button>
              )}
              {onOpenProofModal && (
                <Button
                  size="sm"
                  variant="civic"
                  leftIcon={<UploadCloud className="w-3.5 h-3.5" />}
                  onClick={() => onOpenProofModal(task)}
                >
                  Submit Completion Proof
                </Button>
              )}
            </div>
          )}

          {task.status === 'resolved' && (
            <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle className="w-4 h-4" /> Proof Verified
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
