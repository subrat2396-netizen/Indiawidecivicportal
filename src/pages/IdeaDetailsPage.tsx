import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { ideaService } from '@/services/ideaService';
import { CommunityIdea, IdeaComment, IdeaStatus } from '@/types/idea';
import { Button } from '@/components/common/Button';
import { LoadingState } from '@/components/common/LoadingState';
import {
  Lightbulb,
  Building2,
  ThumbsUp,
  Bookmark,
  MessageSquare,
  MapPin,
  Users,
  CheckCircle2,
  Clock,
  Sparkles,
  Shield,
  AlertTriangle,
  ArrowLeft,
  Share2,
  Trash2,
  Flag,
  CornerDownRight,
  Send,
  Building,
  Check,
  Calendar,
  DollarSign,
  FileText,
  ExternalLink,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export const IdeaDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [idea, setIdea] = useState<CommunityIdea | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Interaction State
  const [upvotesCount, setUpvotesCount] = useState(0);
  const [hasUpvoted, setHasUpvoted] = useState(false);
  const [savesCount, setSavesCount] = useState(0);
  const [hasSaved, setHasSaved] = useState(false);

  // Comment State
  const [newComment, setNewComment] = useState('');
  const [commentType, setCommentType] = useState<string>('discussion');
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  // Review Modal State (For Officers / Supervisors)
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewStatus, setReviewStatus] = useState<IdeaStatus>('approved');
  const [reviewNotes, setReviewNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [estimatedCost, setEstimatedCost] = useState<string>('');
  const [implementationNotes, setImplementationNotes] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Resource Verification Modal State
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [resourceStatus, setResourceStatus] = useState<'ownership_verified' | 'under_feasibility_check' | 'verified_for_reuse' | 'rejected'>('ownership_verified');
  const [verifiedOwnership, setVerifiedOwnership] = useState('');
  const [verifiedCondition, setVerifiedCondition] = useState('');
  const [legalRestrictions, setLegalRestrictions] = useState('');
  const [verificationNotes, setVerificationNotes] = useState('');
  const [isSubmittingVerification, setIsSubmittingVerification] = useState(false);

  // Link Complaint State
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkProblemId, setLinkProblemId] = useState('');
  const [isLinkingProblem, setIsLinkingProblem] = useState(false);

  const isOfficial = user && ['officer', 'supervisor', 'admin', 'super_admin'].includes(user.role);
  const isWorker = user && (user.role.startsWith('worker') || user.role === 'worker');

  const fetchIdeaDetails = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await ideaService.getIdeaById(id);
      setIdea(res.data);
      setUpvotesCount(res.data.upvotesCount);
      setHasUpvoted(!!res.data.hasUpvoted);
      setSavesCount(res.data.savesCount);
      setHasSaved(!!res.data.hasSaved);
    } catch (err: any) {
      setError(err?.message || 'Failed to load idea details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIdeaDetails();
  }, [id]);

  const handleToggleUpvote = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!idea) return;

    try {
      const res = await ideaService.toggleUpvote(idea.id);
      setHasUpvoted(res.data.hasUpvoted);
      setUpvotesCount(res.data.upvotesCount);
    } catch (err) {
      console.error('Failed toggling upvote', err);
    }
  };

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!idea) return;

    try {
      const res = await ideaService.toggleSave(idea.id);
      setHasSaved(res.data.hasSaved);
      setSavesCount(res.data.savesCount);
    } catch (err) {
      console.error('Failed toggling save', err);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!newComment.trim() || !idea) return;

    setIsSubmittingComment(true);
    try {
      await ideaService.addComment(idea.id, {
        comment: newComment,
        commentType,
        parentId: replyToId || undefined,
      });
      setNewComment('');
      setReplyToId(null);
      await fetchIdeaDetails();
    } catch (err: any) {
      alert(err?.message || 'Failed to post comment');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!idea || !window.confirm('Are you sure you want to delete this comment?')) return;
    try {
      await ideaService.deleteComment(idea.id, commentId);
      await fetchIdeaDetails();
    } catch (err: any) {
      alert(err?.message || 'Failed to delete comment');
    }
  };

  const handleReportComment = async (commentId: string) => {
    const reason = window.prompt('Please provide the reason for reporting this comment (e.g. spam, abusive, false info):');
    if (!reason || !idea) return;
    try {
      await ideaService.reportComment(idea.id, commentId, reason);
      alert('Comment flagged for moderation review.');
    } catch (err: any) {
      alert(err?.message || 'Failed to report comment');
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea) return;
    setIsSubmittingReview(true);
    try {
      await ideaService.updateStatus(idea.id, {
        status: reviewStatus,
        reviewNotes,
        rejectionReason: reviewStatus === 'rejected' ? rejectionReason : undefined,
        estimatedCost: estimatedCost ? parseFloat(estimatedCost) : undefined,
        implementationNotes: reviewStatus === 'implemented' ? implementationNotes : undefined,
      });
      setShowReviewModal(false);
      await fetchIdeaDetails();
    } catch (err: any) {
      alert(err?.message || 'Failed to update idea status');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleResourceVerificationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea) return;
    setIsSubmittingVerification(true);
    try {
      await ideaService.verifyResource(idea.id, {
        verificationStatus: resourceStatus,
        verifiedOwnership,
        verifiedCondition,
        legalRestrictions,
        verificationNotes,
      });
      setShowVerifyModal(false);
      await fetchIdeaDetails();
    } catch (err: any) {
      alert(err?.message || 'Failed to save verification');
    } finally {
      setIsSubmittingVerification(false);
    }
  };

  const handleLinkProblemSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea || !linkProblemId.trim()) return;
    setIsLinkingProblem(true);
    try {
      await ideaService.linkProblem(idea.id, linkProblemId.trim());
      setShowLinkModal(false);
      await fetchIdeaDetails();
    } catch (err: any) {
      alert(err?.message || 'Failed to link complaint ticket');
    } finally {
      setIsLinkingProblem(false);
    }
  };

  if (loading) {
    return <LoadingState message="Loading community improvement proposal..." />;
  }

  if (error || !idea) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Community Idea Not Found</h2>
        <p className="text-xs text-slate-500">{error || 'The requested proposal does not exist or has been removed.'}</p>
        <Link to="/ideas">
          <Button size="sm" variant="primary">
            Back to Ideas Feed
          </Button>
        </Link>
      </div>
    );
  }

  const getStatusBadge = (status: IdeaStatus) => {
    switch (status) {
      case 'approved':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" /> Approved for Implementation
          </span>
        );
      case 'in_progress':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-cyan-100 text-cyan-800 dark:bg-cyan-950/80 dark:text-cyan-300 border border-cyan-300 dark:border-cyan-800 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> Groundwork In Progress
          </span>
        );
      case 'feasibility_check':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-300 dark:border-blue-800 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Feasibility Study Underway
          </span>
        );
      case 'under_review':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-300 dark:border-amber-800 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> Under Official Review
          </span>
        );
      case 'implemented':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 border border-purple-300 dark:border-purple-800 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" /> Successfully Implemented
          </span>
        );
      case 'rejected':
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400 border border-slate-300 dark:border-slate-700">
            Reviewed (Not Feasible at this Time)
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            Community Submitted
          </span>
        );
    }
  };

  const getCommentBadge = (role: string, type: string) => {
    if (['officer', 'admin', 'super_admin'].includes(role) || type === 'official_response') {
      return (
        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border border-blue-300 dark:border-blue-800">
          Official Response
        </span>
      );
    }
    if (role === 'supervisor') {
      return (
        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-800">
          Field Supervisor
        </span>
      );
    }
    if (role.startsWith('worker') || type === 'feasibility_insight') {
      return (
        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
          Field Technician / Worker
        </span>
      );
    }
    return null;
  };

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8 w-full min-w-0">
      {/* Navigation & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800 w-full min-w-0">
        <Link
          to="/ideas"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-amber-600 dark:hover:text-amber-400 transition-colors shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Community Ideas Feed</span>
        </Link>

        {/* Action Controls */}
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          {isOfficial && (
            <Button
              size="sm"
              variant="primary"
              className="bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs shadow-sm"
              onClick={() => setShowReviewModal(true)}
            >
              Official Review Actions
            </Button>
          )}

          {isOfficial && idea.resourceDetails && (
            <Button
              size="sm"
              variant="outline"
              className="text-xs border-indigo-300 text-indigo-700 dark:border-indigo-700 dark:text-indigo-300"
              onClick={() => setShowVerifyModal(true)}
            >
              Verify Public Asset
            </Button>
          )}

          <Button
            size="sm"
            variant={hasUpvoted ? 'primary' : 'outline'}
            className={cn(
              'text-xs font-bold',
              hasUpvoted && 'bg-amber-500 hover:bg-amber-600 text-white border-transparent'
            )}
            leftIcon={<ThumbsUp className="w-3.5 h-3.5" />}
            onClick={handleToggleUpvote}
          >
            {hasUpvoted ? 'Supported' : 'Support Idea'} ({upvotesCount})
          </Button>

          <Button
            size="sm"
            variant="outline"
            className="text-xs"
            leftIcon={<Bookmark className={cn('w-3.5 h-3.5', hasSaved && 'fill-amber-500 text-amber-500')} />}
            onClick={handleToggleSave}
          >
            {hasSaved ? 'Saved' : 'Save'}
          </Button>
        </div>
      </div>

      {/* Main Idea Card Header */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              {getStatusBadge(idea.status)}
              <span className="text-xs text-slate-400 font-mono">#{idea.ideaNumber}</span>
              {idea.hasResourceReuse && (
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-900 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" /> Public Asset Reuse Proposal
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
              {idea.title}
            </h1>

            <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 flex-wrap pt-1">
              <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300 font-medium">
                <MapPin className="w-3.5 h-3.5 text-civic-600" />
                {idea.locality}, {idea.city} {idea.address ? `(${idea.address})` : ''}
              </span>
              <span>Proposer: <strong className="text-slate-900 dark:text-white">{idea.authorNameMasked}</strong> ({idea.authorRole})</span>
              <span>Submitted: {new Date(idea.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            </div>
          </div>
        </div>

        {/* Supporting Media Gallery */}
        {idea.mediaUrls && idea.mediaUrls.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
            {idea.mediaUrls.map((url, i) => (
              <div key={url} className="h-48 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800">
                <img src={url} alt={`Evidence ${i + 1}`} className="w-full h-full object-cover hover:scale-105 transition-transform" />
              </div>
            ))}
          </div>
        )}

        {/* Detailed Description */}
        <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Proposal Overview
          </h2>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
            {idea.description}
          </p>
        </div>

        {/* Problem Addressed & Proposed Solution Grid */}
        {(idea.problemAddressed || idea.proposedSolution) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {idea.problemAddressed && (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5 text-xs">
                <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-500" /> Problem or Gap Addressed
                </span>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {idea.problemAddressed}
                </p>
              </div>
            )}

            {idea.proposedSolution && (
              <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 space-y-1.5 text-xs">
                <span className="font-bold text-amber-950 dark:text-amber-200 flex items-center gap-1.5">
                  <Lightbulb className="w-4 h-4 text-amber-600" /> Proposed Community Solution
                </span>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {idea.proposedSolution}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Expected Benefits & Affected Population */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs">
          <div>
            <span className="text-slate-500 block font-medium">Expected Public Benefits</span>
            <span className="font-bold text-slate-900 dark:text-white mt-0.5 block">
              {idea.expectedBenefits || 'General neighborhood amenity upgrade and public utility improvement.'}
            </span>
          </div>

          <div>
            <span className="text-slate-500 block font-medium">Estimated Beneficiaries</span>
            <span className="font-bold text-slate-900 dark:text-white mt-0.5 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-civic-600" />
              ~{(idea.estimatedPeopleBenefited || 50).toLocaleString()} citizens daily
            </span>
          </div>
        </div>

        {/* Linked Urgent Complaint Indicator (Part 13) */}
        {idea.linkedProblem && (
          <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 flex items-center justify-between flex-wrap gap-2 text-xs">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
              <div>
                <span className="font-bold text-red-950 dark:text-red-200">
                  Linked to Urgent Grievance Ticket #{idea.linkedProblem.ticketNumber}
                </span>
                <p className="text-slate-600 dark:text-slate-300 text-[11px] mt-0.5">
                  {idea.linkedProblem.title} (Priority: {idea.linkedProblem.severity.toUpperCase()}, Status: {idea.linkedProblem.status})
                </p>
              </div>
            </div>
            <Link
              to={`/reports/${idea.linkedProblem.id}`}
              className="text-red-700 dark:text-red-300 font-bold hover:underline flex items-center gap-1 text-[11px]"
            >
              View Ticket <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        )}
      </div>

      {/* GOVERNMENT RESOURCE REUSE SPECIFIC CARD (Part 5) */}
      {idea.resourceDetails && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-indigo-200 dark:border-indigo-900 shadow-xl p-6 sm:p-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-indigo-100 dark:border-indigo-900/60">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  Public Resource Reuse & Asset Verification
                </h3>
                <span className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                  Asset: {idea.resourceDetails.resourceName} ({idea.resourceDetails.resourceType.replace(/_/g, ' ')})
                </span>
              </div>
            </div>

            <div>
              <span className={cn(
                'px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1',
                idea.resourceDetails.verificationStatus === 'ownership_verified' || idea.resourceDetails.verificationStatus === 'verified_for_reuse'
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
              )}>
                <Shield className="w-3.5 h-3.5" />
                {idea.resourceDetails.verificationStatus.replace(/_/g, ' ').toUpperCase()}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
            <div>
              <span className="text-slate-500 block">Observed Condition:</span>
              <strong className="text-slate-900 dark:text-white capitalize">
                {idea.resourceDetails.currentCondition.replace(/_/g, ' ')}
              </strong>
            </div>

            <div>
              <span className="text-slate-500 block">Verified Ownership:</span>
              <strong className="text-slate-900 dark:text-white">
                {idea.resourceDetails.verifiedOwnership || 'Pending verification by municipal land records'}
              </strong>
            </div>

            <div>
              <span className="text-slate-500 block">Proposed Community Reuse:</span>
              <strong className="text-slate-900 dark:text-white">
                {idea.resourceDetails.proposedAlternativeUse}
              </strong>
            </div>
          </div>

          {idea.resourceDetails.feasibilityAssessment && (
            <div className="p-3.5 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900 text-xs space-y-1">
              <span className="font-bold text-indigo-950 dark:text-indigo-200">Official Feasibility Assessment:</span>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                {idea.resourceDetails.feasibilityAssessment}
              </p>
            </div>
          )}
        </div>
      )}

      {/* IMPLEMENTATION EVIDENCE (Part 11.F) */}
      {idea.status === 'implemented' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-purple-200 dark:border-purple-900 shadow-xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-purple-600" />
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Implementation Verified
            </h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {idea.implementationNotes || 'This community proposal has been successfully executed and commissioned for public use.'}
          </p>
          {idea.implementedAt && (
            <span className="text-[11px] text-purple-600 font-semibold block">
              Completed on: {new Date(idea.implementedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
            </span>
          )}
        </div>
      )}

      {/* STATUS WORKFLOW & TIMELINE (Part 10) */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 sm:p-8 space-y-6">
        <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Clock className="w-4 h-4 text-civic-600" />
          <span>Status History & Review Log</span>
        </h2>

        {idea.timeline && idea.timeline.length > 0 ? (
          <div className="space-y-4 border-l-2 border-slate-200 dark:border-slate-700 ml-2 pl-4">
            {idea.timeline.map((entry) => (
              <div key={entry.id} className="relative space-y-1 text-xs">
                <div className="absolute -left-[23px] top-1 w-3 h-3 rounded-full bg-amber-500 border-2 border-white dark:border-slate-900" />
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-bold text-slate-900 dark:text-white">{entry.title}</span>
                  <span className="text-[11px] text-slate-400">
                    {new Date(entry.timestamp).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{entry.description}</p>
                <span className="text-[10px] text-slate-400 block">
                  Action logged by: {entry.actorName} ({entry.actorRole})
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400">No review events logged yet.</p>
        )}
      </div>

      {/* COMMUNITY DISCUSSION & COMMENTS (Part 8 & 9) */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-amber-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Community Discussion ({idea.comments?.length || 0})
            </h2>
          </div>
          <span className="text-xs text-slate-400">Citizens, public workers, and officials</span>
        </div>

        {/* Comment Input */}
        <form onSubmit={handleAddComment} className="space-y-3">
          {replyToId && (
            <div className="flex items-center justify-between p-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 text-xs">
              <span>Replying to comment</span>
              <button type="button" onClick={() => setReplyToId(null)} className="text-[11px] font-bold hover:underline">
                Cancel Reply
              </button>
            </div>
          )}

          <div className="flex items-center gap-3 text-xs">
            <span className="text-slate-500 font-medium">Comment Purpose:</span>
            <select
              value={commentType}
              onChange={(e) => setCommentType(e.target.value)}
              className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200"
            >
              <option value="discussion">Community Discussion</option>
              <option value="suggestion">Practical Suggestion</option>
              <option value="concern">Operational Concern</option>
              {isWorker && <option value="feasibility_insight">Technician Groundwork Insight</option>}
              {isOfficial && <option value="official_response">Official Administration Response</option>}
            </select>
          </div>

          <div className="relative">
            <textarea
              required
              rows={3}
              placeholder={
                isOfficial
                  ? 'Add official municipal review response, technical guidance, or timeline...'
                  : isWorker
                  ? 'Share field observations, technical requirements, or equipment needs...'
                  : 'Share your perspective, suggestions, or community benefit insights...'
              }
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-amber-500 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              size="sm"
              variant="primary"
              disabled={isSubmittingComment || !newComment.trim()}
              className="bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs"
              leftIcon={<Send className="w-3.5 h-3.5" />}
            >
              {isSubmittingComment ? 'Posting...' : 'Post Comment'}
            </Button>
          </div>
        </form>

        {/* Comments Feed */}
        <div className="space-y-4 pt-2">
          {idea.comments && idea.comments.length > 0 ? (
            idea.comments.map((comment) => (
              <div
                key={comment.id}
                className={cn(
                  'p-4 rounded-2xl border space-y-2 text-xs transition-colors',
                  comment.isOfficialResponse
                    ? 'bg-blue-50/40 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900'
                    : 'bg-slate-50/70 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700'
                )}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900 dark:text-white">{comment.authorName}</span>
                    {getCommentBadge(comment.authorRole, comment.commentType)}
                  </div>
                  <span className="text-[10px] text-slate-400">
                    {new Date(comment.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </span>
                </div>

                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{comment.comment}</p>

                {/* Comment Actions */}
                <div className="flex items-center gap-3 pt-1 text-[11px] text-slate-500">
                  <button
                    type="button"
                    onClick={() => {
                      setReplyToId(comment.id);
                      window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
                    }}
                    className="hover:text-amber-600 font-semibold flex items-center gap-1"
                  >
                    <CornerDownRight className="w-3 h-3" /> Reply
                  </button>

                  <button
                    type="button"
                    onClick={() => handleReportComment(comment.id)}
                    className="hover:text-rose-600 flex items-center gap-1"
                  >
                    <Flag className="w-3 h-3" /> Report
                  </button>

                  {(user?.id === comment.userId || isOfficial) && (
                    <button
                      type="button"
                      onClick={() => handleDeleteComment(comment.id)}
                      className="hover:text-rose-600 flex items-center gap-1 ml-auto"
                    >
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  )}
                </div>

                {/* Nested Replies */}
                {comment.replies && comment.replies.length > 0 && (
                  <div className="pl-4 border-l-2 border-slate-200 dark:border-slate-700 space-y-2 mt-2 pt-2">
                    {comment.replies.map((reply) => (
                      <div key={reply.id} className="p-2.5 rounded-xl bg-white dark:bg-slate-800 space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-slate-900 dark:text-white">{reply.authorName}</span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(reply.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{reply.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-400 text-center py-4">No comments yet. Start the community discussion!</p>
          )}
        </div>
      </div>

      {/* OFFICIAL REVIEW MODAL (Part 9 & 10) */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-lg w-full p-6 space-y-4 text-xs">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Official Administration Review
            </h3>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Update Proposal Status *
                </label>
                <select
                  value={reviewStatus}
                  onChange={(e) => setReviewStatus(e.target.value as IdeaStatus)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold"
                >
                  <option value="under_review">Under Official Review</option>
                  <option value="feasibility_check">Technical Feasibility Study</option>
                  <option value="approved">Approve for Implementation</option>
                  <option value="in_progress">Groundwork In Progress</option>
                  <option value="implemented">Mark as Successfully Implemented</option>
                  <option value="rejected">Reject Proposal (Reason Required)</option>
                </select>
              </div>

              {reviewStatus === 'rejected' ? (
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Specific Reason for Rejection *
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Provide documented legal, budgetary, or structural justification..."
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl"
                  />
                </div>
              ) : (
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Official Review Notes / Feasibility Assessment
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Enter review decision, required department clearance, and next steps..."
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl"
                  />
                </div>
              )}

              {reviewStatus === 'approved' && (
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Estimated Budget Allocation (₹ Optional)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 500000"
                    value={estimatedCost}
                    onChange={(e) => setEstimatedCost(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl"
                  />
                </div>
              )}

              {reviewStatus === 'implemented' && (
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Implementation Completion Notes
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Document completion details, public commissioning, or work completed..."
                    value={implementationNotes}
                    onChange={(e) => setImplementationNotes(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl"
                  />
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <Button type="button" variant="outline" size="sm" onClick={() => setShowReviewModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm" disabled={isSubmittingReview}>
                  {isSubmittingReview ? 'Recording...' : 'Confirm Decision'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RESOURCE VERIFICATION MODAL (Part 5) */}
      {showVerifyModal && idea.resourceDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-lg w-full p-6 space-y-4 text-xs">
            <h3 className="font-bold text-slate-900 dark:text-white text-base">
              Verify Public Asset & Ownership
            </h3>

            <form onSubmit={handleResourceVerificationSubmit} className="space-y-4">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Verification Status *
                </label>
                <select
                  value={resourceStatus}
                  onChange={(e) => setResourceStatus(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold"
                >
                  <option value="ownership_verified">Ownership Verified (Public Property)</option>
                  <option value="under_feasibility_check">Under Feasibility Assessment</option>
                  <option value="verified_for_reuse">Verified & Approved for Community Reuse</option>
                  <option value="rejected">Rejected (Private Property / Active Official Use)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Verified Ownership / Department
                </label>
                <input
                  type="text"
                  placeholder="e.g. Nagar Nigam Lucknow (Revenue / Works Dept)"
                  value={verifiedOwnership}
                  onChange={(e) => setVerifiedOwnership(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Legal Restrictions or Encumbrance Notes
                </label>
                <input
                  type="text"
                  placeholder="e.g. Clear title, no active litigation"
                  value={legalRestrictions}
                  onChange={(e) => setLegalRestrictions(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Verification Remarks
                </label>
                <textarea
                  rows={2}
                  placeholder="On-site inspection findings and structural condition..."
                  value={verificationNotes}
                  onChange={(e) => setVerificationNotes(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <Button type="button" variant="outline" size="sm" onClick={() => setShowVerifyModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm" disabled={isSubmittingVerification}>
                  {isSubmittingVerification ? 'Saving...' : 'Save Verification'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
