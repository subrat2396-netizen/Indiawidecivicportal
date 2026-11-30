import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { Star, ShieldAlert, CheckCircle2, Award } from 'lucide-react';
import { WorkerFeedback } from '@/types/report';
import { reportService } from '@/services/reportService';
import { cn } from '@/utils/cn';

interface RatingModalProps {
  isOpen: boolean;
  onClose: () => void;
  reportId: string;
  workerName?: string;
  workerTrade?: string;
  onFeedbackSubmitted?: (feedback: WorkerFeedback) => void;
}

export const RatingModal: React.FC<RatingModalProps> = ({
  isOpen,
  onClose,
  reportId,
  workerName = 'Assigned Municipal Technician',
  workerTrade = 'Field Services',
  onFeedbackSubmitted,
}) => {
  const { user } = useAuth();
  const [quality, setQuality] = useState(5);
  const [timeliness, setTimeliness] = useState(5);
  const [professionalism, setProfessionalism] = useState(5);
  const [satisfaction, setSatisfaction] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const feedbackPayload: WorkerFeedback = {
      id: `fb-${Date.now()}`,
      reportId,
      citizenId: user?.id || 'citizen',
      workerId: 'assigned-worker',
      quality,
      timeliness,
      professionalism,
      satisfaction,
      comment: comment.trim(),
      submittedAt: new Date().toISOString(),
      moderationStatus: 'approved',
    };

    try {
      await reportService.submitFeedback(feedbackPayload);
      setSubmitted(true);
      if (onFeedbackSubmitted) onFeedbackSubmitted(feedbackPayload);
      setTimeout(() => {
        onClose();
        setSubmitted(false);
      }, 1800);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStarSelector = (
    label: string,
    description: string,
    currentValue: number,
    setValue: (val: number) => void
  ) => {
    return (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
        <div>
          <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{label}</p>
          <p className="text-[11px] text-slate-400">{description}</p>
        </div>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setValue(star)}
              className="p-1 text-slate-300 hover:scale-110 transition-transform"
              title={`${star} Star`}
            >
              <Star
                className={cn(
                  'w-5 h-5 transition-colors',
                  star <= currentValue
                    ? 'text-amber-400 fill-amber-400'
                    : 'text-slate-300 dark:text-slate-600'
                )}
              />
            </button>
          ))}
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300 ml-1.5 w-4">
            {currentValue}
          </span>
        </div>
      </div>
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-500" />
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Rate Resolution Quality
            </h3>
            <p className="text-xs text-slate-500">
              Evaluator: {workerName} ({workerTrade})
            </p>
          </div>
        </div>
      }
    >
      {submitted ? (
        <div className="py-8 text-center space-y-3">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto animate-bounce" />
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            Feedback Submitted!
          </h4>
          <p className="text-xs text-slate-500 max-w-xs mx-auto">
            Your evaluation has been recorded under municipal service quality benchmarks.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Eligibility & Abuse prevention note */}
          <div className="p-2.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-blue-800 dark:text-blue-300 flex items-start gap-2 text-[11px]">
            <ShieldAlert className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <p>
              <strong>Citizen Verification Policy:</strong> One rating is permitted per verified reporter. Feedback is analyzed by departmental supervisors for constructive process improvement.
            </p>
          </div>

          <div className="space-y-2">
            {renderStarSelector(
              'Quality of Workmanship',
              'Durability, clean finish, and completeness of the fix',
              quality,
              setQuality
            )}
            {renderStarSelector(
              'Timeliness of Response',
              'Resolution speed compared to municipal SLA promise',
              timeliness,
              setTimeliness
            )}
            {renderStarSelector(
              'Safety & Professionalism',
              'Barricades placed, debris removed, polite conduct',
              professionalism,
              setProfessionalism
            )}
            {renderStarSelector(
              'Overall Citizen Satisfaction',
              'Overall experience with ticket resolution',
              satisfaction,
              setSatisfaction
            )}
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Optional Comment or Commendation
            </label>
            <textarea
              rows={3}
              placeholder="Add details regarding the resolution (e.g., 'Repaired thoroughly and waste cleared')..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-civic-500 text-xs"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              Submit Evaluation
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};
