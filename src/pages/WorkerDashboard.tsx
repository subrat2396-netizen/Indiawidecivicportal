import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { workerService } from '@/services/workerService';
import { CivicReport, ResolutionProof } from '@/types/report';
import { WorkerTaskCard } from '@/components/cards/WorkerTaskCard';
import { StatCard } from '@/components/cards/StatCard';
import { VerificationPendingBanner } from '@/components/common/VerificationPendingBanner';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { LoadingState } from '@/components/common/LoadingState';
import { EmptyState } from '@/components/common/EmptyState';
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
} from 'lucide-react';

export const WorkerDashboard: React.FC = () => {
  const { user, isPendingVerification } = useAuth();
  const [assignedTasks, setAssignedTasks] = useState<CivicReport[]>([]);
  const [completedTasks, setCompletedTasks] = useState<CivicReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'assigned' | 'completed'>('assigned');

  // Proof Modal State
  const [proofModalOpen, setProofModalOpen] = useState(false);
  const [selectedTaskForProof, setSelectedTaskForProof] = useState<CivicReport | null>(null);
  const [workerNotes, setWorkerNotes] = useState('');
  const [afterImageUrl, setAfterImageUrl] = useState(
    'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80'
  );
  const [isSubmittingProof, setIsSubmittingProof] = useState(false);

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

  const handleOpenProofModal = (task: CivicReport) => {
    setSelectedTaskForProof(task);
    setWorkerNotes('');
    setProofModalOpen(true);
  };

  const handleSubmitProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTaskForProof) return;

    setIsSubmittingProof(true);
    const workerName = user?.name || 'Field Technician';
    const proof: ResolutionProof = {
      beforeImages: selectedTaskForProof.mediaUrls || [],
      afterImages: [afterImageUrl],
      workerNotes: workerNotes.trim() || 'Work completed adhering to municipal engineering standards.',
      completedAt: new Date().toISOString(),
    };

    try {
      await workerService.updateTaskProgress({
        reportId: selectedTaskForProof.id,
        status: 'resolved',
        workNotes: workerNotes,
        workerName,
        proof,
      });
      setProofModalOpen(false);
      fetchTasks();
    } finally {
      setIsSubmittingProof(false);
    }
  };

  if (loading) return <LoadingState message="Loading field assignments..." />;

  return (
    <div className="space-y-6">
      {/* Verification Pending Banner (Requirement 5 & 12) */}
      <VerificationPendingBanner />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        {/* Header Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-200">
                <Wrench className="w-5 h-5" />
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                Field Technician Dashboard
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Field Technician: <strong>{user?.name}</strong> • Trade: <strong>{user?.roleLabel}</strong> (Employee ID: {user?.employeeId || 'BBMP-FLD-102'})
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`text-xs px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 border ${
                isPendingVerification
                  ? 'bg-amber-50 text-amber-800 border-amber-300'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-300'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>{isPendingVerification ? 'Accreditation Pending' : 'Certified Field Personnel'}</span>
            </span>
          </div>
        </div>

        {/* Worker Performance Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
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
        <div className="space-y-4">
          <div className="flex border-b border-slate-200 dark:border-slate-800 text-xs font-semibold gap-2">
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

      {/* RESOLUTION PROOF UPLOAD MODAL (Requirement 12) */}
      {proofModalOpen && selectedTaskForProof && (
        <Modal
          isOpen={proofModalOpen}
          onClose={() => setProofModalOpen(false)}
          title={
            <div className="flex items-center gap-2">
              <UploadCloud className="w-5 h-5 text-civic-600" />
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Upload Resolution Photographic Proof
                </h3>
                <p className="text-xs text-slate-500">
                  Ticket #{selectedTaskForProof.ticketNumber} • {selectedTaskForProof.title}
                </p>
              </div>
            </div>
          }
        >
          <form onSubmit={handleSubmitProof} className="space-y-4 text-xs">
            {/* Before Photo Preview */}
            <div>
              <span className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Original Complaint Photo (Before Repair)
              </span>
              <img
                src={selectedTaskForProof.mediaUrls[0] || 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80'}
                alt="Before repair"
                className="w-full h-36 rounded-xl object-cover border border-slate-200"
              />
            </div>

            {/* After Photo Upload Simulation */}
            <div className="space-y-2">
              <label className="block font-semibold text-slate-700 dark:text-slate-300">
                After Repair Photograph (Mandatory Proof) *
              </label>
              <div className="border border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-3 text-center bg-slate-50 dark:bg-slate-800">
                <img
                  src={afterImageUrl}
                  alt="After repair preview"
                  className="w-full h-40 rounded-lg object-cover mb-2 border border-slate-200"
                />
                <span className="text-[11px] text-slate-500 block">
                  Simulated camera capture: Clean asphalt patching and debris cleared.
                </span>
              </div>
            </div>

            {/* Field Notes */}
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Field Repair Summary & Materials Used *
              </label>
              <textarea
                rows={3}
                required
                placeholder="e.g. Cleared water logging, applied 120kg cold asphalt mix, compacted surface, and removed warning barricades."
                value={workerNotes}
                onChange={(e) => setWorkerNotes(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <Button type="button" variant="ghost" onClick={() => setProofModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={isSubmittingProof} leftIcon={<CheckCircle className="w-4 h-4" />}>
                Submit Proof & Mark Resolved
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
