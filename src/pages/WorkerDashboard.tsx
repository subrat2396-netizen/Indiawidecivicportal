import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { workerService } from '@/services/workerService';
import { uploadLiveCameraMedia, uploadMedia } from '@/services/apiClient';
import { CivicReport, ResolutionProof } from '@/types/report';
import { WorkerTaskCard } from '@/components/cards/WorkerTaskCard';
import { StatCard } from '@/components/cards/StatCard';
import { VerificationPendingBanner } from '@/components/common/VerificationPendingBanner';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { LoadingState } from '@/components/common/LoadingState';
import { EmptyState } from '@/components/common/EmptyState';
import { LiveCameraCapture, LiveCameraCaptureResult } from '@/components/camera/LiveCameraCapture';
import { VerificationBadge } from '@/components/evidence/VerificationBadge';
import { RequestExtensionModal } from '@/components/worker/RequestExtensionModal';
import { cn } from '@/utils/cn';
import {
  Wrench,
  CheckCircle,
  Clock,
  UploadCloud,
  FileCheck,
  Shield,
  Layers,
  Award,
  AlertCircle,
  Camera,
  X,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  MapPin,
  CheckCircle2,
} from 'lucide-react';

export const WorkerDashboard: React.FC = () => {
  const { user, isPendingVerification } = useAuth();
  const [assignedTasks, setAssignedTasks] = useState<CivicReport[]>([]);
  const [completedTasks, setCompletedTasks] = useState<CivicReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'assigned' | 'completed'>('assigned');
  const [extensionModalOpen, setExtensionModalOpen] = useState(false);
  const [selectedTaskForExtension, setSelectedTaskForExtension] = useState<CivicReport | null>(null);

  // Before-Evidence Modal State
  const [beforeModalOpen, setBeforeModalOpen] = useState(false);
  const [selectedTaskForBefore, setSelectedTaskForBefore] = useState<CivicReport | null>(null);
  const [beforeCapture, setBeforeCapture] = useState<{
    url: string;
    sha256?: string;
    lat?: number;
    lng?: number;
    timestamp: string;
  } | null>(null);
  const [showCameraForBefore, setShowCameraForBefore] = useState(true);
  const [isSubmittingBefore, setIsSubmittingBefore] = useState(false);

  // Completion Proof Modal State
  const [proofModalOpen, setProofModalOpen] = useState(false);
  const [selectedTaskForProof, setSelectedTaskForProof] = useState<CivicReport | null>(null);
  const [workerNotes, setWorkerNotes] = useState('');
  const [materialsUsed, setMaterialsUsed] = useState('');
  const [afterCapture, setAfterCapture] = useState<{
    url: string;
    sha256?: string;
    lat?: number;
    lng?: number;
    timestamp: string;
    isLiveCapture: boolean;
  } | null>(null);
  const [showCameraForAfter, setShowCameraForAfter] = useState(false);
  const [activeChallenge, setActiveChallenge] = useState<{
    challengeCode: string;
    challengePrompt: string;
    expiresAt: string;
  } | null>(null);
  const [aiAssessmentResult, setAiAssessmentResult] = useState<any | null>(null);
  const [isSubmittingProof, setIsSubmittingProof] = useState(false);
  const [proofError, setProofError] = useState<string | null>(null);

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const [assignedRes, compRes] = await Promise.all([
        workerService.getAssignedTasks(user?.id),
        workerService.getCompletedTasks(user?.id),
      ]);
      setAssignedTasks(assignedRes.data);
      setCompletedTasks(compRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [user]);

  const handleAcceptTask = async (reportId: string) => {
    const workerName = user?.name || 'Field Technician';
    await workerService.acceptTask(reportId, workerName);
    fetchTasks();
  };

  const handleDeclineTask = async (reportId: string) => {
    const reason = prompt('Please specify why this assignment is declined (e.g., beyond equipment capacity):');
    if (!reason) return;
    const workerName = user?.name || 'Field Technician';
    await workerService.declineTask(reportId, reason, workerName);
    fetchTasks();
  };

  // Open Before-Work Evidence Modal
  const handleOpenBeforeModal = async (task: CivicReport) => {
    setSelectedTaskForBefore(task);
    setBeforeCapture(null);
    setShowCameraForBefore(true);
    setBeforeModalOpen(true);
    const chalRes = await workerService.getChallenge(task.id, 'before');
    if (chalRes.data) {
      setActiveChallenge(chalRes.data);
    }
  };

  // Handle Before-Work Live Camera Capture
  const handleBeforeCameraCapture = async (result: LiveCameraCaptureResult) => {
    if (!selectedTaskForBefore) return;
    try {
      const uploadRes = await uploadLiveCameraMedia({
        file: result.file,
        filename: result.file.name,
        isLiveCapture: true,
        capturedAt: result.capturedAt,
        capturedLat: result.lat,
        capturedLng: result.lng,
        expectedLat: selectedTaskForBefore.location.lat,
        expectedLng: selectedTaskForBefore.location.lng,
        challengeCode: activeChallenge?.challengeCode,
      });

      setBeforeCapture({
        url: uploadRes.url,
        sha256: uploadRes.sha256Hash,
        lat: result.lat,
        lng: result.lng,
        timestamp: result.capturedAt,
      });
      setShowCameraForBefore(false);
    } catch (e: any) {
      alert(e?.message || 'Failed to process before evidence image.');
    }
  };

  // Save Before-Work Evidence
  const handleSubmitBeforeEvidence = async () => {
    if (!selectedTaskForBefore || !beforeCapture) return;
    setIsSubmittingBefore(true);
    try {
      await workerService.submitBeforeEvidence(selectedTaskForBefore.id, {
        beforeImages: [beforeCapture.url],
        beforeProofType: 'live_camera',
        beforeLat: beforeCapture.lat,
        beforeLng: beforeCapture.lng,
        beforeCapturedAt: beforeCapture.timestamp,
        beforeSha256: beforeCapture.sha256,
        notes: 'Pre-work condition captured live on site.',
      });
      setBeforeModalOpen(false);
      fetchTasks();
    } finally {
      setIsSubmittingBefore(false);
    }
  };

  // Open After-Work Completion Proof Modal
  const handleOpenProofModal = async (task: CivicReport) => {
    setSelectedTaskForProof(task);
    setWorkerNotes('');
    setMaterialsUsed('');
    setAfterCapture(null);
    setAiAssessmentResult(null);
    setShowCameraForAfter(false);
    setProofError(null);
    setProofModalOpen(true);

    // Fetch dynamic random challenge
    const chalRes = await workerService.getChallenge(task.id, 'after');
    if (chalRes.data) {
      setActiveChallenge(chalRes.data);
    }
  };

  // Handle After-Work Live Camera Capture
  const handleAfterCameraCapture = async (result: LiveCameraCaptureResult) => {
    if (!selectedTaskForProof) return;
    try {
      const beforeImgUrl =
        selectedTaskForProof.resolutionProof?.beforeImages?.[0] ||
        selectedTaskForProof.mediaUrls?.[0] ||
        '';
      const beforeFilename = beforeImgUrl.replace('/uploads/', '');

      const uploadRes = await uploadLiveCameraMedia({
        file: result.file,
        filename: result.file.name,
        isLiveCapture: true,
        capturedAt: result.capturedAt,
        capturedLat: result.lat,
        capturedLng: result.lng,
        expectedLat: selectedTaskForProof.location.lat,
        expectedLng: selectedTaskForProof.location.lng,
        challengeCode: activeChallenge?.challengeCode,
        beforeFilename,
      });

      setAfterCapture({
        url: uploadRes.url,
        sha256: uploadRes.sha256Hash,
        lat: result.lat,
        lng: result.lng,
        timestamp: result.capturedAt,
        isLiveCapture: true,
      });

      if (uploadRes.aiAssessment) {
        setAiAssessmentResult(uploadRes.aiAssessment);
      }
      setShowCameraForAfter(false);
    } catch (e: any) {
      setProofError(e?.message || 'Failed to verify live completion evidence.');
    }
  };

  // Fallback Gallery Upload for After-Work Proof
  const handleAfterGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadMedia(file);
      setAfterCapture({
        url,
        timestamp: new Date().toISOString(),
        isLiveCapture: false,
      });
    } catch (err: any) {
      setProofError(err?.message || 'Failed to upload photo from gallery.');
    }
  };

  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTaskForProof || !afterCapture) {
      setProofError('Please capture or attach the required "After Repair" photograph.');
      return;
    }

    setIsSubmittingProof(true);
    setProofError(null);
    const workerName = user?.name || 'Field Technician';

    const beforeImages = selectedTaskForProof.resolutionProof?.beforeImages?.length
      ? selectedTaskForProof.resolutionProof.beforeImages
      : selectedTaskForProof.mediaUrls || [];

    const proof: ResolutionProof = {
      beforeImages,
      afterImages: [afterCapture.url],
      beforeProofType: selectedTaskForProof.resolutionProof?.beforeProofType || 'live_camera',
      afterProofType: afterCapture.isLiveCapture ? 'live_camera' : 'gallery',
      afterCapturedAt: afterCapture.timestamp,
      afterLat: afterCapture.lat,
      afterLng: afterCapture.lng,
      afterSha256: afterCapture.sha256,
      beforeSha256: selectedTaskForProof.resolutionProof?.beforeSha256,
      challengePrompt: activeChallenge?.challengePrompt,
      workerNotes: workerNotes.trim() || 'Work completed adhering to municipal engineering standards.',
      materialsUsed: materialsUsed.trim() || undefined,
      completedAt: new Date().toISOString(),
    };

    try {
      await workerService.uploadResolutionProof(
        selectedTaskForProof.id,
        proof,
        workerName
      );
      setProofModalOpen(false);
      fetchTasks();
    } catch (err: any) {
      setProofError(err?.message || 'Failed to submit resolution proof to server.');
    } finally {
      setIsSubmittingProof(false);
    }
  };

  if (loading) return <LoadingState message="Loading field assignments..." />;

  return (
    <div className="space-y-6">
      {/* Verification Pending Banner (Requirement 5 & 12) */}
      <VerificationPendingBanner />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 space-y-6 sm:space-y-8 w-full min-w-0">
        {/* Header Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800 w-full min-w-0">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200 shrink-0">
                <Wrench className="w-5 h-5" />
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white break-words">
                Field Technician Dashboard
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 break-words">
              Field Technician: <strong>{user?.name}</strong> • Trade: <strong>{user?.roleLabel}</strong> (Employee ID: {user?.employeeId || 'BBMP-FLD-102'})
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`text-xs px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 border ${
                isPendingVerification
                  ? 'bg-amber-50 text-amber-800 border-amber-300'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-300'
              }`}
            >
              <Shield className="w-3.5 h-3.5 shrink-0" />
              <span>{isPendingVerification ? 'Accreditation Pending' : 'Certified Field Personnel'}</span>
            </span>
          </div>
        </div>

        {/* Worker Performance Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full min-w-0">
          <StatCard
            label="Assigned Active Work Orders"
            value={assignedTasks.length}
            subtext="Awaiting mobilization or in progress"
            icon={<Clock className="w-5 h-5 text-amber-600" />}
          />
          <StatCard
            label="Completed & Proof Uploaded"
            value={completedTasks.length}
            subtext="Verified by ward officers"
            icon={<CheckCircle className="w-5 h-5 text-emerald-600" />}
          />
          <StatCard
            label="SLA On-Time Completion"
            value="94.2%"
            subtext="Within 48h ward target"
            trend={{ value: '+2.1%', isPositive: true }}
            icon={<Award className="w-5 h-5 text-civic-600" />}
          />
          <StatCard
            label="Average Citizen Rating"
            value="4.8 ★"
            subtext="Based on 42 verified reviews"
            icon={<Award className="w-5 h-5 text-amber-500" />}
          />
        </div>

        {/* Tasks Section Tabs */}
        <div className="space-y-4 w-full min-w-0">
          <div className="flex border-b border-slate-200 dark:border-slate-800 text-xs font-semibold gap-2 overflow-x-auto scrollbar-none w-full min-w-0 pb-0.5">
            <button
              onClick={() => setActiveTab('assigned')}
              className={`pb-3 px-4 border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === 'assigned'
                  ? 'border-civic-600 text-civic-700 dark:text-civic-300 font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>Assigned Field Tasks ({assignedTasks.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('completed')}
              className={`pb-3 px-4 border-b-2 transition-colors flex items-center gap-2 ${
                activeTab === 'completed'
                  ? 'border-civic-600 text-civic-700 dark:text-civic-300 font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <CheckCircle className="w-4 h-4" />
              <span>Work History & Proof Archive ({completedTasks.length})</span>
            </button>
          </div>

          {activeTab === 'assigned' && (
            <div>
              {assignedTasks.length === 0 ? (
                <EmptyState
                  title="No Pending Work Orders"
                  description="All assigned complaints have been addressed. Check back when ward officers dispatch new tickets."
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {assignedTasks.map((task) => (
                    <WorkerTaskCard
                      key={task.id}
                      task={task}
                      onAccept={handleAcceptTask}
                      onDecline={handleDeclineTask}
                      onOpenProofModal={handleOpenProofModal}
                      onOpenBeforeEvidenceModal={handleOpenBeforeModal}
                      onRequestExtension={(t) => {
                        setSelectedTaskForExtension(t);
                        setExtensionModalOpen(true);
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'completed' && (
            <div>
              {completedTasks.length === 0 ? (
                <EmptyState
                  title="No Completed Tasks Logged Yet"
                  description="When you finish a work order and upload photographic resolution proof, it appears here."
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {completedTasks.map((task) => (
                    <WorkerTaskCard key={task.id} task={task} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* BEFORE-WORK EVIDENCE MODAL */}
      {beforeModalOpen && selectedTaskForBefore && (
        <Modal
          isOpen={beforeModalOpen}
          onClose={() => setBeforeModalOpen(false)}
          title={
            <div className="flex items-center gap-2">
              <Camera className="w-5 h-5 text-amber-500" />
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Record Before-Work Evidence
                </h3>
                <p className="text-xs text-slate-500">
                  Ticket #{selectedTaskForBefore.ticketNumber} • {selectedTaskForBefore.title}
                </p>
              </div>
            </div>
          }
        >
          <div className="space-y-4 text-xs">
            {activeChallenge && (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-amber-800 dark:text-amber-300 space-y-1">
                <div className="font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  Pre-Commencement Challenge
                </div>
                <p className="text-[11px]">{activeChallenge.challengePrompt}</p>
                <div className="font-mono font-bold text-xs">Code: {activeChallenge.challengeCode}</div>
              </div>
            )}

            {showCameraForBefore ? (
              <LiveCameraCapture
                onCapture={handleBeforeCameraCapture}
                onCancel={() => setShowCameraForBefore(false)}
                title="Field Live Camera — Before Proof"
                subtitle="Authenticates real-time on-site arrival before mobilizing machinery."
                challengeCode={activeChallenge?.challengeCode}
                challengePrompt={activeChallenge?.challengePrompt}
                expectedLat={selectedTaskForBefore.location.lat}
                expectedLng={selectedTaskForBefore.location.lng}
              />
            ) : beforeCapture ? (
              <div className="space-y-3">
                <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <img src={beforeCapture.url} alt="Before work" className="w-full h-full object-cover" />
                  <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-md px-2 py-1 rounded text-[11px] text-white flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    Live Camera Sealed
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>SHA-256: {beforeCapture.sha256?.substring(0, 16)}...</span>
                  <button
                    onClick={() => setShowCameraForBefore(true)}
                    className="text-cyan-600 font-semibold hover:underline"
                  >
                    Retake Before Photo
                  </button>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <Button variant="ghost" onClick={() => setBeforeModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    isLoading={isSubmittingBefore}
                    onClick={handleSubmitBeforeEvidence}
                  >
                    Confirm & Save Before Evidence
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-6">
                <Button variant="primary" onClick={() => setShowCameraForBefore(true)}>
                  <Camera className="w-4 h-4 mr-1.5" />
                  Launch Live Camera
                </Button>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* RESOLUTION PROOF UPLOAD MODAL WITH LIVE CAMERA & AI AUDIT */}
      {proofModalOpen && selectedTaskForProof && (
        <Modal
          isOpen={proofModalOpen}
          onClose={() => setProofModalOpen(false)}
          title={
            <div className="flex items-center gap-2">
              <UploadCloud className="w-5 h-5 text-civic-600" />
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Submit Verified Resolution Proof
                </h3>
                <p className="text-xs text-slate-500">
                  Ticket #{selectedTaskForProof.ticketNumber} • {selectedTaskForProof.title}
                </p>
              </div>
            </div>
          }
        >
          <form onSubmit={handleSubmitProof} className="space-y-4 text-xs">
            {/* Dynamic Challenge Card */}
            {activeChallenge && (
              <div className="p-3.5 rounded-xl bg-cyan-50/70 dark:bg-cyan-950/40 border border-cyan-200 dark:border-cyan-900 text-cyan-900 dark:text-cyan-200 space-y-1.5">
                <div className="font-semibold flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-cyan-500" />
                    Anti-Replay Verification Challenge
                  </span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-200 dark:bg-cyan-900 text-cyan-800 dark:text-cyan-300">
                    {activeChallenge.challengeCode}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-cyan-800/90 dark:text-cyan-300/90">
                  {activeChallenge.challengePrompt}
                </p>
              </div>
            )}

            {proofError && (
              <div className="p-3 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{proofError}</span>
              </div>
            )}

            {/* Before vs After Side-by-Side Preview in Modal */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Before Photo */}
              <div className="space-y-1">
                <span className="block font-semibold text-slate-700 dark:text-slate-300 text-[11px]">
                  Before Repair Condition
                </span>
                <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <img
                    src={
                      selectedTaskForProof.resolutionProof?.beforeImages?.[0] ||
                      selectedTaskForProof.mediaUrls[0] ||
                      'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80'
                    }
                    alt="Before repair"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-md px-2 py-0.5 rounded text-[10px] text-white">
                    BEFORE
                  </div>
                </div>
              </div>

              {/* After Photo */}
              <div className="space-y-1">
                <span className="block font-semibold text-slate-700 dark:text-slate-300 text-[11px]">
                  After Repair (Live Evidence) *
                </span>
                {afterCapture ? (
                  <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-950 border border-slate-200 dark:border-slate-800">
                    <img
                      src={afterCapture.url}
                      alt="After repair evidence"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-md px-2 py-0.5 rounded text-[10px] text-white flex items-center gap-1">
                      {afterCapture.isLiveCapture ? (
                        <>
                          <ShieldCheck className="w-3 h-3 text-emerald-400" />
                          <span>LIVE SEALED</span>
                        </>
                      ) : (
                        <span>GALLERY</span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowCameraForAfter(true)}
                      className="absolute bottom-2 right-2 px-2 py-1 bg-black/80 hover:bg-black text-white text-[10px] rounded-md backdrop-blur-md"
                    >
                      Retake
                    </button>
                  </div>
                ) : (
                  <div className="aspect-video rounded-xl border-2 border-dashed border-cyan-400 dark:border-cyan-700 bg-cyan-50/30 dark:bg-cyan-950/20 flex flex-col items-center justify-center p-3 text-center">
                    <Camera className="w-7 h-7 text-cyan-600 dark:text-cyan-400 mb-1.5" />
                    <button
                      type="button"
                      onClick={() => setShowCameraForAfter(true)}
                      className="text-xs font-semibold text-cyan-700 dark:text-cyan-300 hover:underline"
                    >
                      Capture via Live Camera
                    </button>
                    <span className="text-[10px] text-slate-400 mt-0.5">
                      Includes hardware timestamp & challenge seal
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Live Camera Viewport if Active */}
            {showCameraForAfter && (
              <div className="pt-2">
                <LiveCameraCapture
                  onCapture={handleAfterCameraCapture}
                  onCancel={() => setShowCameraForAfter(false)}
                  title="Capture Completed Repair Evidence"
                  subtitle="Make sure the repair site and dynamic challenge code are clearly visible."
                  challengeCode={activeChallenge?.challengeCode}
                  challengePrompt={activeChallenge?.challengePrompt}
                  expectedLat={selectedTaskForProof.location.lat}
                  expectedLng={selectedTaskForProof.location.lng}
                />
              </div>
            )}

            {/* AI Instant Verification Assessment Pill */}
            {aiAssessmentResult && (
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="flex items-center gap-1 text-slate-800 dark:text-slate-200">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-500" />
                    AI Verification Analysis
                  </span>
                  <span
                    className={cn(
                      'text-[10px] font-bold px-2 py-0.5 rounded-full',
                      aiAssessmentResult.verdict === 'VERIFIED'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                    )}
                  >
                    {aiAssessmentResult.verdict === 'VERIFIED'
                      ? 'AI Verified (Low Fraud Risk)'
                      : 'Queued for Manual Review'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  {aiAssessmentResult.summary}
                </p>
              </div>
            )}

            {/* Materials Used */}
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Materials & Equipment Utilized
              </label>
              <input
                type="text"
                placeholder="e.g. 150kg Cold asphalt mix, compaction tamper, safety barricades"
                value={materialsUsed}
                onChange={(e) => setMaterialsUsed(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
              />
            </div>

            {/* Field Notes */}
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Technician Work Summary *
              </label>
              <textarea
                rows={3}
                required
                placeholder="e.g. Pothole cleaned, dry primed, and resurfaced flush with existing road grade."
                value={workerNotes}
                onChange={(e) => setWorkerNotes(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
              <label className="text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer">
                <span>Or upload from gallery</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAfterGalleryUpload}
                  className="hidden"
                />
              </label>

              <div className="flex items-center gap-2">
                <Button type="button" variant="ghost" onClick={() => setProofModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  isLoading={isSubmittingProof}
                  disabled={!afterCapture}
                  leftIcon={<CheckCircle className="w-4 h-4" />}
                >
                  Submit Proof & Complete
                </Button>
              </div>
            </div>
          </form>
        </Modal>
      )}

      {/* SLA Extension Request Modal */}
      {extensionModalOpen && selectedTaskForExtension && (
        <RequestExtensionModal
          isOpen={extensionModalOpen}
          onClose={() => setExtensionModalOpen(false)}
          problemId={selectedTaskForExtension.id}
          ticketNumber={selectedTaskForExtension.ticketNumber}
          onSuccess={fetchTasks}
        />
      )}
    </div>
  );
};
