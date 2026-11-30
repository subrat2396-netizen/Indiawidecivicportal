import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { reportService } from '@/services/reportService';
import { upvoteService } from '@/services/upvoteService';
import { useAuth } from '@/context/AuthContext';
import { CivicReport, TimelineEntry } from '@/types/report';
import { CityMap } from '@/components/map/CityMap';
import { RatingModal } from '@/components/report/RatingModal';
import { Button } from '@/components/common/Button';
import { LoadingState } from '@/components/common/LoadingState';
import { ProblemCard } from '@/components/cards/ProblemCard';
import { BeforeAfterSlider } from '@/components/evidence/BeforeAfterSlider';
import { VerificationBadge } from '@/components/evidence/VerificationBadge';
import { SlaCountdownBadge } from '@/components/common/SlaCountdownBadge';
import { escalationService } from '@/services/escalationService';
import {
  getStatusBadgeConfig,
  getSeverityBadgeConfig,
  getCategoryInfo,
  formatDateTime,
  formatRelativeTime,
} from '@/utils/formatters';
import {
  MapPin,
  ThumbsUp,
  Clock,
  Share2,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  Shield,
  User,
  Building,
  Check,
  Award,
  Layers,
  ArrowLeft,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export const ProblemDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [report, setReport] = useState<CivicReport | null>(null);
  const [relatedReports, setRelatedReports] = useState<CivicReport[]>([]);
  const [loading, setLoading] = useState(true);

  // Upvote state
  const [upvotes, setUpvotes] = useState(0);
  const [hasUpvoted, setHasUpvoted] = useState(false);
  const [isUpvoting, setIsUpvoting] = useState(false);

  // Reopen Modal / Action
  const [reopenModalOpen, setReopenModalOpen] = useState(false);
  const [reopenReason, setReopenReason] = useState('');
  const [isReopening, setIsReopening] = useState(false);

  // Rating Modal
  const [ratingModalOpen, setRatingModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    reportService.getReportById(id).then((res) => {
      if (res.data) {
        setReport(res.data);
        setUpvotes(res.data.upvotesCount);
        setHasUpvoted(!!res.data.hasUserUpvoted);

        // Fetch related reports in same category/locality
        reportService.getReports({ category: res.data.category, city: res.data.location.city }).then((rel) => {
          setRelatedReports(rel.data.filter((r) => r.id !== res.data?.id).slice(0, 2));
        });
      }
      setLoading(false);
    });
  }, [id]);

  if (loading) return <LoadingState message="Loading ticket details..." />;
  if (!report) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center space-y-4">
        <h2 className="text-xl font-bold">Report Not Found</h2>
        <p className="text-xs text-slate-500">The ticket #{id} could not be located in municipal records.</p>
        <Link to="/explore">
          <Button variant="primary">Return to Explore</Button>
        </Link>
      </div>
    );
  }

  const statusConfig = getStatusBadgeConfig(report.status);
  const severityConfig = getSeverityBadgeConfig(report.severity);
  const categoryInfo = getCategoryInfo(report.category);

  const handleUpvote = async () => {
    if (isUpvoting) return;
    setIsUpvoting(true);

    const nextUpvoted = !hasUpvoted;
    const nextCount = nextUpvoted ? upvotes + 1 : Math.max(0, upvotes - 1);
    setHasUpvoted(nextUpvoted);
    setUpvotes(nextCount);

    try {
      const res = await upvoteService.toggleUpvote(report.id);
      setHasUpvoted(res.data.hasUpvoted);
      setUpvotes(res.data.newCount);
    } catch {
      setHasUpvoted(hasUpvoted);
      setUpvotes(upvotes);
    } finally {
      setIsUpvoting(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReopenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reopenReason.trim() || !report) return;
    setIsReopening(true);
    try {
      const res = await reportService.disputeResolution(report.id, reopenReason.trim());
      setReport(res.data);
      setReopenModalOpen(false);
      setReopenReason('');
    } catch (err: any) {
      alert(err?.message || 'Failed to dispute resolution.');
    } finally {
      setIsReopening(false);
    }
  };

  const handleEmergencyEscalate = async () => {
    const reason = prompt('Enter critical emergency hazard details (e.g. live exposed electrical wires, road cave-in, gas leak):');
    if (!reason) return;
    try {
      const res = await escalationService.emergencyEscalate(report.id, reason);
      setReport(res.data);
      alert('🚨 EMERGENCY ESCALATION: Senior executive authorities have been notified.');
    } catch (err: any) {
      alert(err?.message || 'Emergency escalation failed');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8 w-full min-w-0">
      {/* Top Breadcrumb & Action Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full min-w-0">
        <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap min-w-0">
          <Link to="/explore" className="hover:text-slate-800 dark:hover:text-white flex items-center gap-1 shrink-0">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Explore
          </Link>
          <span>/</span>
          <span className="truncate">{report.location.city}</span>
          <span>/</span>
          <span className="font-mono font-bold text-slate-700 dark:text-slate-300 shrink-0">
            #{report.ticketNumber}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          {!['resolved', 'closed', 'rejected'].includes(report.status) && (
            <Button
              size="sm"
              variant="outline"
              className="text-rose-600 border-rose-300 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-950/40"
              leftIcon={<AlertTriangle className="w-3.5 h-3.5 text-rose-600" />}
              onClick={handleEmergencyEscalate}
            >
              Report Hazard
            </Button>
          )}

          {/* Share Button */}
          <Button
            size="sm"
            variant="outline"
            leftIcon={copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
            onClick={handleShare}
          >
            {copied ? 'Link Copied' : 'Share Ticket'}
          </Button>

          {/* Upvote Button */}
          <Button
            size="sm"
            variant={hasUpvoted ? 'primary' : 'outline'}
            leftIcon={<ThumbsUp className={cn('w-3.5 h-3.5', hasUpvoted && 'fill-white')} />}
            onClick={handleUpvote}
            isLoading={isUpvoting}
          >
            {hasUpvoted ? 'Upvoted' : 'Upvote Issue'} ({upvotes})
          </Button>
        </div>
      </div>

      {/* Main Grid: Details (Left 8) + Sidebar (Right 4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full min-w-0">
        {/* Left Column: Full Issue Details */}
        <div className="lg:col-span-8 space-y-6 w-full min-w-0">
          {/* Header Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs font-bold text-slate-400">
                #{report.ticketNumber}
              </span>
              <span className={cn('text-xs px-2.5 py-1 rounded-full font-bold uppercase tracking-wider', severityConfig.color)}>
                {severityConfig.label}
              </span>
              <span className={cn('text-xs px-3 py-1 rounded-full font-bold border flex items-center gap-1.5', statusConfig.color)}>
                <span className={cn('w-2 h-2 rounded-full', statusConfig.dot)} />
                {statusConfig.label}
              </span>

              <SlaCountdownBadge
                resolutionDeadline={report.slaResolutionDeadline}
                nextEscalationDeadline={report.slaNextEscalationDeadline}
                isEscalated={report.isEscalated}
                escalationLevel={report.currentEscalationLevel}
                isSlaPaused={report.isSlaPaused}
                slaPauseReason={report.slaPauseReason}
              />
            </div>

            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug">
              {report.title}
            </h1>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {report.description}
            </p>

            {/* Photo Gallery Preview with Live Verification Seals */}
            {report.mediaUrls && report.mediaUrls.length > 0 && (
              <div className="pt-2">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                    Citizen Evidence Photographs ({report.mediaUrls.length})
                  </span>
                  <span className="text-[11px] text-cyan-600 dark:text-cyan-400 font-medium flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5" /> Hardware & Geotag Authenticated
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {report.mediaUrls.map((url, idx) => {
                    const mediaItem = report.mediaItems?.[idx];
                    return (
                      <div
                        key={idx}
                        className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 h-64 bg-slate-900 group"
                      >
                        <img
                          src={url}
                          alt={`Evidence ${idx + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                          <VerificationBadge
                            isLiveCapture={mediaItem?.isLiveCapture}
                            verificationStatus={mediaItem?.verificationStatus || (mediaItem?.isLiveCapture ? 'verified' : 'unverified')}
                            size="sm"
                          />
                        </div>
                        {mediaItem?.sha256Hash && (
                          <div className="absolute bottom-2 left-2 bg-slate-950/80 backdrop-blur-md px-2 py-0.5 rounded text-[10px] font-mono text-slate-300">
                            SHA: {mediaItem.sha256Hash.substring(0, 12)}...
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Interactive Before & After Resolution Slider */}
            {report.resolutionProof && (
              <div className="mt-6 space-y-4">
                <BeforeAfterSlider
                  proof={report.resolutionProof}
                  ticketNumber={report.ticketNumber}
                  isCitizen={true}
                  onDispute={() => setReopenModalOpen(true)}
                />

                {/* Rating CTA Card */}
                <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 flex items-center justify-between flex-wrap gap-3">
                  <div className="text-xs text-amber-900 dark:text-amber-200">
                    <span className="font-semibold block">Citizen Evaluation</span>
                    <span className="text-slate-600 dark:text-slate-400 text-[11px]">
                      Did this verified field repair solve the issue in your neighborhood?
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant="civic"
                    leftIcon={<Award className="w-4 h-4 text-amber-300" />}
                    onClick={() => setRatingModalOpen(true)}
                  >
                    {report.feedback ? 'View / Update Rating' : 'Rate Resolution Quality'}
                  </Button>
                </div>
              </div>
            )}

            {/* Reopening Action Card (If resolved or rejected and proof not shown) */}
            {!report.resolutionProof && (report.status === 'resolved' || report.status === 'rejected') && (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    Problem Still Persisting?
                  </span>
                  <p className="text-slate-500 text-[11px] mt-0.5">
                    If the repair was incomplete or hazardous again, you can request an escalation review.
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-orange-700 border-orange-300 hover:bg-orange-50 shrink-0"
                  leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
                  onClick={() => setReopenModalOpen(true)}
                >
                  Still Not Resolved / Reopen
                </Button>
              </div>
            )}
          </div>

          {/* Timestamped Status Timeline (Requirement 11) */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-civic-600" />
                <span>Timestamped Audit Timeline</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Every action taken by citizens, triage bots, and ward engineers is permanently logged.
              </p>
            </div>

            <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
              {report.timeline.map((event, idx) => {
                const eventConfig = getStatusBadgeConfig(event.status);
                return (
                  <div key={event.id} className="relative group">
                    {/* Timeline Node Icon */}
                    <div
                      className={cn(
                        'absolute -left-6 top-1 w-5 h-5 rounded-full border-2 border-white dark:border-slate-900 flex items-center justify-center',
                        eventConfig.dot
                      )}
                    />

                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs space-y-1.5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <span className="font-bold text-slate-900 dark:text-white text-sm">
                          {event.title}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {formatDateTime(event.timestamp)}
                        </span>
                      </div>

                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                        {event.description}
                      </p>

                      <div className="flex items-center gap-2 text-[10px] text-slate-400 pt-1">
                        <span className="font-semibold text-civic-700 dark:text-civic-400">
                          {event.actorRole}:
                        </span>
                        <span>{event.actorName}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Escalation Hierarchy Trail */}
          {report.escalations && report.escalations.length > 0 && (
            <div className="bg-amber-50/50 dark:bg-amber-950/20 rounded-3xl border border-amber-200 dark:border-amber-900/60 p-6 sm:p-8 space-y-4">
              <h3 className="text-sm font-bold text-amber-900 dark:text-amber-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>Administrative Escalation Trail ({report.escalations.length})</span>
              </h3>

              <div className="space-y-3">
                {report.escalations.map((esc) => (
                  <div
                    key={esc.id}
                    className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between font-semibold">
                      <span className="text-amber-800 dark:text-amber-300">
                        Level {esc.escalationLevel === 99 ? 'EMERGENCY' : esc.escalationLevel}: {esc.toDesignation || 'Higher Authority'}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {formatDateTime(esc.escalatedAt)}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300">
                      {esc.reason}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SLA Extension History */}
          {report.extensionRequests && report.extensionRequests.length > 0 && (
            <div className="bg-purple-50/50 dark:bg-purple-950/20 rounded-3xl border border-purple-200 dark:border-purple-900/60 p-6 sm:p-8 space-y-4">
              <h3 className="text-sm font-bold text-purple-900 dark:text-purple-200 flex items-center gap-2">
                <Clock className="w-4 h-4 text-purple-600" />
                <span>SLA Deadline Extensions ({report.extensionRequests.length})</span>
              </h3>

              <div className="space-y-3">
                {report.extensionRequests.map((ext) => (
                  <div
                    key={ext.id}
                    className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-800 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between font-semibold">
                      <span className="text-purple-800 dark:text-purple-300">
                        +{ext.requestedHours} Hours • Status: <strong className="uppercase">{ext.status}</strong>
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {formatDateTime(ext.createdAt)}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300">
                      Reason: &ldquo;{ext.reason}&rdquo;
                    </p>
                    {ext.reviewNotes && (
                      <p className="text-[11px] text-slate-500 italic">
                        Reviewer feedback: &ldquo;{ext.reviewNotes}&rdquo;
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Location, Assignment & Map */}
        <div className="lg:col-span-4 space-y-6 sticky top-24 w-full min-w-0">
          {/* Problem Location Map Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-civic-600" />
              <span>Problem Site Coordinates</span>
            </h3>

            <CityMap
              center={[report.location.lat, report.location.lng]}
              zoom={15}
              reports={[report]}
              selectedReportId={report.id}
              className="h-56 w-full"
            />

            <div className="text-xs space-y-2 pt-1">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">
                  Location Address
                </span>
                <p className="font-semibold text-slate-800 dark:text-slate-200">
                  {report.location.address}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-slate-400 block">Locality & Ward:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {report.location.locality} (Ward {report.location.ward})
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">City & State:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {report.location.city}, {report.location.state}
                  </span>
                </div>
              </div>

              {report.location.landmark && (
                <div className="text-[11px]">
                  <span className="text-slate-400 block">Landmark:</span>
                  <span className="text-slate-700 dark:text-slate-300 font-medium">
                    {report.location.landmark}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Department & Assignment Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3 text-xs">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Building className="w-4 h-4 text-civic-600" />
              <span>Assigned Municipal Division</span>
            </h3>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-2">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">
                  Department
                </span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {report.department}
                </span>
              </div>

              {report.assignedWorkerName && (
                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">
                    Assigned Field Technician
                  </span>
                  <p className="font-bold text-slate-800 dark:text-slate-200">
                    {report.assignedWorkerName}
                  </p>
                  <span className="text-[11px] text-slate-500">
                    Trade: {report.assignedWorkerTrade || 'Municipal Field Squad'}
                  </span>
                  {report.assignedWorker?.supervisorName && (
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Supervisor: <strong>{report.assignedWorker.supervisorName}</strong>
                    </p>
                  )}
                </div>
              )}

              {report.escalatedToUser && (
                <div className="pt-2 border-t border-amber-200 dark:border-amber-800">
                  <span className="text-amber-700 dark:text-amber-400 text-[10px] uppercase font-bold block">
                    Escalated Oversight Officer (Level {report.currentEscalationLevel})
                  </span>
                  <p className="font-bold text-amber-900 dark:text-amber-200">
                    {report.escalatedToUser.name}
                  </p>
                  <span className="text-[11px] text-amber-700 dark:text-amber-300">
                    {report.escalatedToUser.designation || report.escalatedToUser.roleLabel}
                  </span>
                </div>
              )}

              {report.slaResolutionDeadline && (
                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Target Resolution:</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">
                      {new Date(report.slaResolutionDeadline).toLocaleString()}
                    </span>
                  </div>
                  {report.totalPausedMinutes ? (
                    <div className="flex items-center justify-between text-amber-600">
                      <span>Total Time Paused:</span>
                      <span>{report.totalPausedMinutes} mins credited</span>
                    </div>
                  ) : null}
                </div>
              )}
            </div>

            <div className="text-[11px] text-slate-400 leading-relaxed">
              Reported by: <strong>{report.reporterNameMasked}</strong> (Citizen Identity Protected by Privacy Shield)
            </div>
          </div>

          {/* Related Reports in Vicinity */}
          {relatedReports.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Nearby Reports in Same Category
              </h3>
              <div className="space-y-3">
                {relatedReports.map((rel) => (
                  <ProblemCard key={rel.id} report={rel} compact={true} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* REOPENING MODAL */}
      {reopenModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-orange-600" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Request Ticket Reopening
              </h3>
            </div>

            <p className="text-slate-500">
              Please explain why this issue requires re-inspection by the supervising municipal officer.
            </p>

            <form onSubmit={handleReopenSubmit} className="space-y-4">
              <textarea
                rows={4}
                required
                placeholder="e.g. The pothole was only filled with loose gravel and washed away with yesterday's rain. Asphalt seal required..."
                value={reopenReason}
                onChange={(e) => setReopenReason(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs leading-relaxed"
              />

              <div className="flex items-center justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => setReopenModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" isLoading={isReopening}>
                  Submit Reopening Request
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RATING MODAL (Requirement 14) */}
      <RatingModal
        isOpen={ratingModalOpen}
        onClose={() => setRatingModalOpen(false)}
        reportId={report.id}
        workerName={report.assignedWorkerName}
        workerTrade={report.assignedWorkerTrade}
        onFeedbackSubmitted={(fb) => {
          setReport({ ...report, feedback: fb });
        }}
      />
    </div>
  );
};
