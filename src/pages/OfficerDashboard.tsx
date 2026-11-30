import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { departmentService } from '@/services/departmentService';
import { reportService } from '@/services/reportService';
import { CivicReport, ReportSeverity } from '@/types/report';
import { User } from '@/types/auth';
import { VerificationPendingBanner } from '@/components/common/VerificationPendingBanner';
import { StatCard } from '@/components/cards/StatCard';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { LoadingState } from '@/components/common/LoadingState';
import { EmptyState } from '@/components/common/EmptyState';
import {
  getStatusBadgeConfig,
  getSeverityBadgeConfig,
  formatRelativeTime,
} from '@/utils/formatters';
import {
  UserCheck,
  CheckCircle2,
  XCircle,
  Clock,
  RotateCcw,
  ShieldAlert,
  ArrowRight,
  FileQuestion,
  UserPlus,
  Send,
  AlertTriangle,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export const OfficerDashboard: React.FC = () => {
  const { user } = useAuth();
  const [queue, setQueue] = useState<CivicReport[]>([]);
  const [availableWorkers, setAvailableWorkers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Verification / Action Dialog State
  const [selectedReport, setSelectedReport] = useState<CivicReport | null>(null);
  const [actionModalType, setActionModalType] = useState<'verify' | 'reject' | 'info' | null>(null);
  const [targetSeverity, setTargetSeverity] = useState<ReportSeverity>('high');
  const [targetDepartment, setTargetDepartment] = useState('Major Roads & Infrastructure Wing');
  const [selectedWorkerId, setSelectedWorkerId] = useState('');
  const [actionComment, setActionComment] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchQueue = async () => {
    setLoading(true);
    try {
      const [queueRes, workersRes] = await Promise.all([
        departmentService.getPendingVerificationQueue(),
        departmentService.getAvailableWorkers(),
      ]);
      setQueue(queueRes.data);
      setAvailableWorkers(workersRes.data);
      if (workersRes.data.length > 0) {
        setSelectedWorkerId(workersRes.data[0].id);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const handleOpenAction = (report: CivicReport, type: 'verify' | 'reject' | 'info') => {
    setSelectedReport(report);
    setActionModalType(type);
    setTargetSeverity(report.severity);
    setTargetDepartment(report.department || 'Major Roads & Infrastructure Wing');
    setActionComment('');
  };

  const handleExecuteAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReport || !actionModalType) return;
    setIsProcessing(true);

    const officerName = user?.name || 'Smt. Priya Rao (AEE)';

    try {
      if (actionModalType === 'verify') {
        const assignedWorker = availableWorkers.find((w) => w.id === selectedWorkerId);
        await departmentService.verifyReport(
          selectedReport.id,
          targetSeverity,
          targetDepartment,
          selectedWorkerId,
          assignedWorker?.name || 'Assigned Field Crew',
          officerName
        );
      } else if (actionModalType === 'reject') {
        await departmentService.rejectReport(
          selectedReport.id,
          actionComment || 'Does not fall under municipal jurisdiction.',
          officerName
        );
      } else if (actionModalType === 'info') {
        await departmentService.requestMoreInfo(
          selectedReport.id,
          actionComment || 'Please provide photo proof from daylight or nearest street corner landmark.',
          officerName
        );
      }
      setActionModalType(null);
      fetchQueue();
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) return <LoadingState message="Loading municipal officer triage queue..." />;

  const reopenedCount = queue.filter((r) => r.status === 'reopened').length;
  const criticalCount = queue.filter((r) => r.severity === 'critical').length;

  return (
    <div className="space-y-6">
      <VerificationPendingBanner />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-200">
                <UserCheck className="w-5 h-5" />
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                Ward Municipal Officer Portal
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Officer: <strong>{user?.name || 'Smt. Priya Rao, KAS'}</strong> (AEE - South Zone) • Reviewing Ward Queue for <strong>{user?.city || 'Bengaluru'}</strong>
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs px-3 py-1.5 rounded-xl font-bold bg-purple-50 text-purple-800 dark:bg-purple-950 dark:text-purple-300 border border-purple-200">
              Ward Triage Authority
            </span>
          </div>
        </div>

        {/* Queue Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <StatCard
            label="Complaints Awaiting Triage"
            value={queue.length}
            subtext="Needs inspection or worker dispatch"
            icon={<Clock className="w-5 h-5 text-purple-600" />}
          />
          <StatCard
            label="Reopening Escalations"
            value={reopenedCount}
            subtext="Citizens reported incomplete fix"
            icon={<RotateCcw className="w-5 h-5 text-orange-600" />}
          />
          <StatCard
            label="Critical Public Hazards"
            value={criticalCount}
            subtext="Require 24h SLA intervention"
            icon={<AlertTriangle className="w-5 h-5 text-red-600" />}
          />
          <StatCard
            label="Available Field Technicians"
            value={availableWorkers.length}
            subtext="Electricians, Sanitation, Drainage"
            icon={<UserCheck className="w-5 h-5 text-emerald-600" />}
          />
        </div>

        {/* Triage Queue Table */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Pending Grievance Verification Queue ({queue.length})
              </h2>
              <p className="text-xs text-slate-500">
                Verify issue authenticity, assign to certified technicians, or request supplementary information.
              </p>
            </div>
          </div>

          {queue.length === 0 ? (
            <EmptyState
              title="Grievance Queue Clear"
              description="No complaints are currently awaiting officer verification in your ward."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
                <thead className="bg-slate-50 dark:bg-slate-800/60 uppercase font-semibold text-[10px] tracking-wider border-y border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">
                  <tr>
                    <th className="py-3 px-3">Ticket #</th>
                    <th className="py-3 px-3">Title & Locality</th>
                    <th className="py-3 px-3">Category</th>
                    <th className="py-3 px-3">Severity</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Submitted</th>
                    <th className="py-3 px-3 text-right">Officer Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {queue.map((report) => {
                    const statusConfig = getStatusBadgeConfig(report.status);
                    const severityConfig = getSeverityBadgeConfig(report.severity);
                    return (
                      <tr key={report.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                        <td className="py-3 px-3 font-mono font-bold text-slate-800 dark:text-slate-200">
                          #{report.ticketNumber}
                        </td>
                        <td className="py-3 px-3 max-w-xs">
                          <div className="font-bold text-slate-900 dark:text-white line-clamp-1">
                            {report.title}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {report.location.locality} (Ward {report.location.ward})
                          </div>
                        </td>
                        <td className="py-3 px-3 capitalize">{report.category.replace('_', ' ')}</td>
                        <td className="py-3 px-3">
                          <span className={cn('text-[10px] px-2 py-0.5 rounded-full font-bold uppercase', severityConfig.color)}>
                            {severityConfig.label}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className={cn('text-[10px] px-2 py-0.5 rounded-full font-semibold border', statusConfig.color)}>
                            {statusConfig.label}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-400">{formatRelativeTime(report.createdAt)}</td>
                        <td className="py-3 px-3 text-right space-x-1.5 whitespace-nowrap">
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => handleOpenAction(report, 'verify')}
                          >
                            Verify & Dispatch
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleOpenAction(report, 'info')}
                          >
                            More Info
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-rose-600 hover:bg-rose-50"
                            onClick={() => handleOpenAction(report, 'reject')}
                          >
                            Reject
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* OFFICER ACTION MODAL */}
      {actionModalType && selectedReport && (
        <Modal
          isOpen={!!actionModalType}
          onClose={() => setActionModalType(null)}
          title={
            <div className="flex items-center gap-2">
              {actionModalType === 'verify' && <CheckCircle2 className="w-5 h-5 text-emerald-600" />}
              {actionModalType === 'reject' && <XCircle className="w-5 h-5 text-rose-600" />}
              {actionModalType === 'info' && <FileQuestion className="w-5 h-5 text-blue-600" />}
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white capitalize">
                  {actionModalType === 'verify' && 'Verify & Mobilize Field Crew'}
                  {actionModalType === 'reject' && 'Reject Public Grievance'}
                  {actionModalType === 'info' && 'Request Citizen Information'}
                </h3>
                <p className="text-xs text-slate-500">
                  Ticket #{selectedReport.ticketNumber} • {selectedReport.title}
                </p>
              </div>
            </div>
          }
        >
          <form onSubmit={handleExecuteAction} className="space-y-4 text-xs">
            {actionModalType === 'verify' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Assigned Municipal Department *
                    </label>
                    <select
                      value={targetDepartment}
                      onChange={(e) => setTargetDepartment(e.target.value)}
                      className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700"
                    >
                      <option value="Major Roads & Infrastructure Wing">Major Roads & Infrastructure Wing</option>
                      <option value="Electrical & Street Lighting Wing">Electrical & Street Lighting Wing</option>
                      <option value="Solid Waste Management (SWM)">Solid Waste Management (SWM)</option>
                      <option value="Stormwater Drains & Sewerage Board">Stormwater Drains & Sewerage Board</option>
                      <option value="Water Supply & Sewerage Board">Water Supply & Sewerage Board</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Confirmed Priority Severity *
                    </label>
                    <select
                      value={targetSeverity}
                      onChange={(e) => setTargetSeverity(e.target.value as any)}
                      className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700"
                    >
                      <option value="critical">Critical (24h Target)</option>
                      <option value="high">High (48h SLA)</option>
                      <option value="medium">Medium (72h SLA)</option>
                      <option value="low">Low (Routine maintenance)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Assign to Verified Field Personnel / Squad *
                  </label>
                  <select
                    value={selectedWorkerId}
                    onChange={(e) => setSelectedWorkerId(e.target.value)}
                    className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-medium"
                  >
                    {availableWorkers.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name} — {w.roleLabel} ({w.department || 'Field Services'})
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {(actionModalType === 'reject' || actionModalType === 'info') && (
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  {actionModalType === 'reject' ? 'Rejection Reason (Dispatched to Citizen)' : 'Information Needed from Citizen'}
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder={
                    actionModalType === 'reject'
                      ? 'e.g. Location falls under National Highway Authority (NHAI) jurisdiction rather than municipal corporation...'
                      : 'e.g. Please provide photo from daylight showing the street pole number...'
                  }
                  value={actionComment}
                  onChange={(e) => setActionComment(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <Button type="button" variant="ghost" onClick={() => setActionModalType(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" isLoading={isProcessing}>
                {actionModalType === 'verify' && 'Confirm & Mobilize Crew'}
                {actionModalType === 'reject' && 'Confirm Rejection'}
                {actionModalType === 'info' && 'Send Request'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
