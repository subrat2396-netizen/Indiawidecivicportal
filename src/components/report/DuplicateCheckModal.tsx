import React from 'react';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { DuplicateReportCandidate } from '@/types/report';
import {
  getStatusBadgeConfig,
  formatRelativeTime,
  getCategoryInfo,
} from '@/utils/formatters';
import { upvoteService } from '@/services/upvoteService';
import {
  AlertCircle,
  ThumbsUp,
  MapPin,
  ExternalLink,
  CheckCircle2,
  HelpCircle,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';

interface DuplicateCheckModalProps {
  isOpen: boolean;
  onClose: () => void;
  duplicates: DuplicateReportCandidate[];
  onProceedAnyway: () => void;
  onUpvoteCandidate: (candidateId: string) => void;
}

export const DuplicateCheckModal: React.FC<DuplicateCheckModalProps> = ({
  isOpen,
  onClose,
  duplicates,
  onProceedAnyway,
  onUpvoteCandidate,
}) => {
  const [upvotedIds, setUpvotedIds] = React.useState<string[]>([]);

  const handleUpvote = async (candidateId: string) => {
    await upvoteService.toggleUpvote(candidateId);
    setUpvotedIds((prev) => [...prev, candidateId]);
    onUpvoteCandidate(candidateId);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="3xl"
      title={
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Possible Existing Reports Detected ({duplicates.length})
            </h3>
            <p className="text-xs text-slate-500">
              Someone nearby may have already reported this problem. Upvoting merges civic pressure!
            </p>
          </div>
        </div>
      }
    >
      <div className="space-y-4 text-xs">
        {/* Info Banner */}
        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200 leading-relaxed text-[11px] flex items-start gap-2">
          <HelpCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong>Why duplicate triage matters:</strong> Municipal field crews can resolve issues faster when community reports are clustered. If your problem matches any ticket below, upvoting it boosts its escalation priority without splitting work orders.
          </div>
        </div>

        {/* Candidate List */}
        <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
          {duplicates.map((candidate) => {
            const { report, similarityScore, distanceInMeters, matchingCriteria } = candidate;
            const statusConfig = getStatusBadgeConfig(report.status);
            const categoryInfo = getCategoryInfo(report.category);
            const isUpvotedByMe = upvotedIds.includes(report.id) || report.hasUserUpvoted;

            return (
              <div
                key={report.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-3 hover:border-slate-300 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-[10px] text-slate-400">
                        #{report.ticketNumber}
                      </span>
                      <span className={cn('text-[10px] px-2 py-0.5 rounded-full font-semibold border', statusConfig.color)}>
                        {statusConfig.label}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                        {similarityScore}% Match
                      </span>
                      <span className="text-[10px] text-slate-400">
                        ~{distanceInMeters}m away
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      {report.title}
                    </h4>

                    <p className="text-slate-500 text-xs line-clamp-2">
                      {report.description}
                    </p>
                  </div>

                  {report.mediaUrls && report.mediaUrls[0] && (
                    <img
                      src={report.mediaUrls[0]}
                      alt={report.title}
                      className="w-20 h-20 rounded-lg object-cover border border-slate-200 dark:border-slate-800 shrink-0"
                    />
                  )}
                </div>

                {/* Match Criteria Chips */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {matchingCriteria.map((crit, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded"
                    >
                      {crit}
                    </span>
                  ))}
                </div>

                {/* Footer Actions */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-3 text-slate-400 text-[11px]">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {report.location.locality}
                    </span>
                    <span>Reported {formatRelativeTime(report.createdAt)}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/reports/${report.id}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-civic-600"
                    >
                      <span>View</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>

                    <Button
                      size="sm"
                      variant={isUpvotedByMe ? 'secondary' : 'primary'}
                      leftIcon={<ThumbsUp className="w-3.5 h-3.5" />}
                      onClick={() => handleUpvote(report.id)}
                    >
                      {isUpvotedByMe ? 'Upvoted ✓' : `Upvote (${report.upvotesCount})`}
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Modal Bottom Controls */}
        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-[11px] text-slate-400">
            If your issue is distinct or describes a different hazard, you can proceed with filing your new ticket.
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <Button variant="ghost" onClick={onClose}>
              Back to Form
            </Button>
            <Button variant="civic" onClick={onProceedAnyway} rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
              None of These — File New Report
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
