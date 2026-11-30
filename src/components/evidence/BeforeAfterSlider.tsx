import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ResolutionProof } from '@/types/report';
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  Columns,
  Maximize2,
  Clock,
  MapPin,
  Sparkles,
  Info,
  ChevronDown,
  ChevronUp,
  FileCheck,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { cn } from '@/utils/cn';

export interface BeforeAfterSliderProps {
  proof: ResolutionProof;
  ticketNumber?: string;
  onApprove?: () => void;
  onReject?: () => void;
  onDispute?: () => void;
  isOfficer?: boolean;
  isCitizen?: boolean;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  proof,
  ticketNumber,
  onApprove,
  onReject,
  onDispute,
  isOfficer = false,
  isCitizen = false,
}) => {
  const [sliderPosition, setSliderPosition] = useState(50); // 0 to 100%
  const [isDragging, setIsDragging] = useState(false);
  const [viewMode, setViewMode] = useState<'slider' | 'side-by-side'>('slider');
  const [showAiDetails, setShowAiDetails] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const beforeImg =
    Array.isArray(proof.beforeImages) && proof.beforeImages.length > 0
      ? proof.beforeImages[0]
      : 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80';

  const afterImg =
    Array.isArray(proof.afterImages) && proof.afterImages.length > 0
      ? proof.afterImages[0]
      : 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80';

  const handleMove = useCallback(
    (clientX: number) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = clientX - rect.left;
      const percent = Math.max(0, Math.min(100, (x / rect.width) * 100));
      setSliderPosition(percent);
    },
    []
  );

  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      if (!isDragging) return;
      handleMove(e.touches[0].clientX);
    },
    [isDragging, handleMove]
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging) return;
      handleMove(e.clientX);
    },
    [isDragging, handleMove]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp, handleTouchMove]);

  const assessment = proof.aiFraudAssessment;
  const isVerified = proof.verificationStatus === 'verified';
  const isNeedsReview = proof.verificationStatus === 'needs_review';
  const isRejected = proof.verificationStatus === 'rejected';

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      {/* Top Header & Verification Status Banner */}
      <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-base flex items-center gap-2">
              Resolution Evidence Verification
              {ticketNumber && <span className="text-xs text-slate-500 font-normal">#{ticketNumber}</span>}
            </h3>

            {/* Status Badges */}
            {isVerified && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                <ShieldCheck className="w-3.5 h-3.5" /> AI & Field Verified
              </span>
            )}
            {isNeedsReview && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                <AlertTriangle className="w-3.5 h-3.5" /> Officer Review Required
              </span>
            )}
            {isRejected && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border border-rose-300 dark:border-rose-800">
                Evidence Rejected
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Compare authenticated on-site before and after photographs to confirm genuine civic problem resolution.
          </p>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center rounded-xl bg-slate-100 dark:bg-slate-800 p-1 border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setViewMode('slider')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition',
              viewMode === 'slider'
                ? 'bg-white dark:bg-slate-900 text-cyan-600 dark:text-cyan-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            )}
          >
            <Sliders className="w-3.5 h-3.5" />
            Split Slider
          </button>
          <button
            onClick={() => setViewMode('side-by-side')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition',
              viewMode === 'side-by-side'
                ? 'bg-white dark:bg-slate-900 text-cyan-600 dark:text-cyan-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            )}
          >
            <Columns className="w-3.5 h-3.5" />
            Side by Side
          </button>
        </div>
      </div>

      {/* Main Comparison Area */}
      <div className="p-4 sm:p-5">
        {viewMode === 'slider' ? (
          // Split Drag Slider
          <div
            ref={containerRef}
            className="relative w-full aspect-video sm:aspect-[16/9] max-h-[500px] rounded-xl overflow-hidden select-none bg-slate-950 cursor-ew-resize border border-slate-300 dark:border-slate-700 shadow-inner"
            onMouseDown={(e) => {
              setIsDragging(true);
              handleMove(e.clientX);
            }}
            onTouchStart={(e) => {
              setIsDragging(true);
              handleMove(e.touches[0].clientX);
            }}
          >
            {/* After Image (Full background) */}
            <img
              src={afterImg}
              alt="After Resolution"
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            />

            {/* Before Image (Clipped overlay) */}
            <div
              className="absolute inset-0 overflow-hidden pointer-events-none"
              style={{ width: `${sliderPosition}%` }}
            >
              <img
                src={beforeImg}
                alt="Before Resolution"
                className="absolute inset-0 w-full h-full object-cover max-w-none"
                style={{ width: containerRef.current ? `${containerRef.current.clientWidth}px` : '100%' }}
              />
            </div>

            {/* Drag Handle Divider */}
            <div
              className="absolute top-0 bottom-0 w-1 bg-white shadow-2xl cursor-ew-resize flex items-center justify-center pointer-events-none"
              style={{ left: `${sliderPosition}%` }}
            >
              <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-900 shadow-xl border-2 border-cyan-500 flex items-center justify-center text-cyan-600 dark:text-cyan-400">
                <Sliders className="w-4 h-4" />
              </div>
            </div>

            {/* Floating Labels */}
            <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-md text-xs font-semibold text-white pointer-events-none flex items-center gap-1.5 border border-white/20">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              BEFORE WORK
            </div>
            <div className="absolute top-3 right-3 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-md text-xs font-semibold text-white pointer-events-none flex items-center gap-1.5 border border-white/20">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              AFTER WORK (COMPLETED)
            </div>
          </div>
        ) : (
          // Side by Side View
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-950 border border-slate-300 dark:border-slate-700">
                <img src={beforeImg} alt="Before Problem Site" className="w-full h-full object-cover" />
                <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-md text-xs font-semibold text-white flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                  BEFORE WORK
                </div>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
                <span>Proof Type: {proof.beforeProofType === 'live_camera' ? 'Live Camera' : 'Gallery'}</span>
                {proof.beforeSha256 && (
                  <span className="font-mono text-[11px]">SHA: {proof.beforeSha256.substring(0, 10)}...</span>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-950 border border-slate-300 dark:border-slate-700">
                <img src={afterImg} alt="After Problem Resolution" className="w-full h-full object-cover" />
                <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-md text-xs font-semibold text-white flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  AFTER RESOLUTION
                </div>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between">
                <span>Proof Type: {proof.afterProofType === 'live_camera' ? 'Live Camera' : 'Gallery'}</span>
                {proof.afterSha256 && (
                  <span className="font-mono text-[11px]">SHA: {proof.afterSha256.substring(0, 10)}...</span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Worker Notes & Challenge Metadata Card */}
        <div className="mt-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
              <FileCheck className="w-4 h-4 text-cyan-600" />
              <span className="font-medium">Technician Notes:</span>
              <span>{proof.workerNotes || 'Municipal repair completed adhering to standards.'}</span>
            </div>
            {proof.completedAt && (
              <div className="text-slate-500 flex items-center gap-1 font-mono text-[11px]">
                <Clock className="w-3.5 h-3.5" />
                {new Date(proof.completedAt).toLocaleString('en-IN')}
              </div>
            )}
          </div>

          {proof.challengePrompt && (
            <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span className="font-medium">Random Challenge:</span>
                <span className="text-slate-500 dark:text-slate-400">{proof.challengePrompt}</span>
              </div>
              <span
                className={cn(
                  'text-[11px] font-semibold px-2 py-0.5 rounded-full',
                  proof.challengePassed
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                )}
              >
                {proof.challengePassed ? 'Challenge Validated' : 'Unchecked'}
              </span>
            </div>
          )}
        </div>

        {/* AI Fraud & Verification Audit Details (Collapsible) */}
        {assessment && (
          <div className="mt-4 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
            <button
              onClick={() => setShowAiDetails(!showAiDetails)}
              className="w-full px-4 py-3 bg-slate-100/70 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between text-xs font-medium text-slate-800 dark:text-slate-200 transition"
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-500" />
                <span>AI Evidence Risk & Authenticity Assessment</span>
                <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-cyan-100 dark:bg-cyan-950 text-cyan-800 dark:text-cyan-300">
                  Risk: {assessment.fraudRiskScore}% | Resolution: {assessment.resolutionScore}%
                </span>
              </div>
              {showAiDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showAiDetails && (
              <div className="p-4 bg-white dark:bg-slate-900 text-xs space-y-3">
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 leading-relaxed">
                  {assessment.summary}
                </div>

                {assessment.positiveIndicators && assessment.positiveIndicators.length > 0 && (
                  <div className="space-y-1">
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      Positive Authenticity Indicators:
                    </span>
                    <ul className="list-disc list-inside space-y-0.5 text-slate-600 dark:text-slate-400">
                      {assessment.positiveIndicators.map((pos, idx) => (
                        <li key={idx}>{pos}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {assessment.riskFactors && assessment.riskFactors.length > 0 && (
                  <div className="space-y-1">
                    <span className="font-semibold text-amber-600 dark:text-amber-400">
                      Flagged Inconsistencies / Risk Factors:
                    </span>
                    <ul className="list-disc list-inside space-y-0.5 text-slate-600 dark:text-slate-400">
                      {assessment.riskFactors.map((risk, idx) => (
                        <li key={idx}>{risk}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 font-mono text-[11px] text-slate-500 space-y-0.5">
                  <div>SHA-256 Hash: {assessment.metadataAnalysis?.sha256Hash || 'N/A'}</div>
                  {assessment.metadataAnalysis?.gpsDistanceMeters !== undefined && (
                    <div>GPS Distance to Site: {assessment.metadataAnalysis.gpsDistanceMeters}m</div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Action Controls for Officers or Citizens */}
        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          {/* Citizen Reopen / Dispute Flow */}
          {isCitizen && onDispute && (
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Button
                variant="outline"
                size="sm"
                onClick={onDispute}
                className="text-xs text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900 hover:bg-rose-50 dark:hover:bg-rose-950/40"
              >
                <AlertTriangle className="w-3.5 h-3.5 mr-1.5" />
                Still Not Resolved? Dispute Resolution
              </Button>
            </div>
          )}

          {/* Officer Verification Queue Actions */}
          {isOfficer && (onApprove || onReject) && (
            <div className="flex items-center gap-2 ml-auto w-full sm:w-auto justify-end">
              {onReject && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onReject}
                  className="text-xs text-rose-600 border-rose-300 hover:bg-rose-50 dark:border-rose-800 dark:hover:bg-rose-950/50"
                >
                  Reject & Request Recapture
                </Button>
              )}
              {onApprove && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={onApprove}
                  className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white"
                >
                  <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
                  Approve Resolution Proof
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
