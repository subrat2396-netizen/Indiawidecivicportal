import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { departmentService, AuditLogEntry } from '@/services/departmentService';
import { reportService } from '@/services/reportService';
import { CivicReport } from '@/types/report';
import { User } from '@/types/auth';
import { StatCard } from '@/components/cards/StatCard';
import { Button } from '@/components/common/Button';
import { LoadingState } from '@/components/common/LoadingState';
import { formatDateTime, formatRelativeTime, getStatusBadgeConfig } from '@/utils/formatters';
import {
  ShieldCheck,
  Building,
  Users,
  CheckCircle2,
  Clock,
  AlertTriangle,
  History,
  Settings,
  Layers,
  MapPin,
  Check,
  X,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'workload' | 'accreditations' | 'audit_logs' | 'cities'>('workload');

  const [departmentQueue, setDepartmentQueue] = useState<CivicReport[]>([]);
  const [pendingUsers, setPendingUsers] = useState<User[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [approvingUserId, setApprovingUserId] = useState<string | null>(null);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [queueRes, usersRes, logsRes] = await Promise.all([
        reportService.getReports({}),
        departmentService.getPendingUserVerifications(),
        departmentService.getAuditLogs(),
      ]);
      setDepartmentQueue(queueRes.data);
      setPendingUsers(usersRes.data);
      setAuditLogs(logsRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleApproveUser = async (userId: string) => {
    setApprovingUserId(userId);
    try {
      await departmentService.approveUserVerification(userId, user?.name || 'Chief Administrator');
      fetchAll();
    } finally {
      setApprovingUserId(null);
    }
  };

  if (loading) return <LoadingState message="Loading administrative oversight console..." />;

  const overdueTasks = departmentQueue.filter((r) => r.status === 'in_progress' || r.status === 'assigned');
  const criticalCount = departmentQueue.filter((r) => r.severity === 'critical').length;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8 w-full min-w-0">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800 w-full min-w-0">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 shrink-0">
              <Building className="w-5 h-5" />
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white break-words">
              Municipal Commission Administration Console
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 break-words">
            Administrator: <strong>{user?.name || 'Chief Municipal Admin'}</strong> • Urban Governance & Accreditation Directorate
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs px-3 py-1.5 rounded-xl font-bold bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200 border border-emerald-300">
            Super Administrator Tier
          </span>
        </div>
      </div>

      {/* Admin Performance Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full min-w-0">
        <StatCard
          label="Active Municipal Reports"
          value={departmentQueue.length}
          subtext="Across all departments & zones"
          icon={<Layers className="w-5 h-5 text-civic-600" />}
        />
        <StatCard
          label="Pending Worker Accreditations"
          value={pendingUsers.length}
          subtext="Awaiting credential sign-off"
          icon={<Users className="w-5 h-5 text-amber-600" />}
        />
        <StatCard
          label="Critical Hazard Alerts"
          value={criticalCount}
          subtext="Monitored by Commissionerate"
          icon={<AlertTriangle className="w-5 h-5 text-red-600" />}
        />
        <StatCard
          label="Compliance Audit Trail"
          value={auditLogs.length}
          subtext="Logged security events"
          icon={<History className="w-5 h-5 text-blue-600" />}
        />
      </div>

      {/* Admin Tabs */}
      <div className="space-y-4 w-full min-w-0">
        <div className="flex border-b border-slate-200 dark:border-slate-800 text-xs font-semibold gap-2 overflow-x-auto scrollbar-none w-full min-w-0 pb-0.5">
          <button
            onClick={() => setActiveTab('workload')}
            className={`pb-3 px-4 border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'workload'
                ? 'border-civic-600 text-civic-700 dark:text-civic-300 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Department Workloads ({overdueTasks.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('accreditations')}
            className={`pb-3 px-4 border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'accreditations'
                ? 'border-civic-600 text-civic-700 dark:text-civic-300 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Worker & Officer Accreditations ({pendingUsers.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('audit_logs')}
            className={`pb-3 px-4 border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'audit_logs'
                ? 'border-civic-600 text-civic-700 dark:text-civic-300 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Platform Audit Logs ({auditLogs.length})</span>
          </button>
        </div>

        {/* WORKLOAD OVERVIEW TAB */}
        {activeTab === 'workload' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Active Municipal Work Orders & Overdue Task Monitoring
              </h2>
              <p className="text-xs text-slate-500">
                Departmental queues across roads, drainage, water supply, and street lighting.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
                <thead className="bg-slate-50 dark:bg-slate-800/60 uppercase font-semibold text-[10px] tracking-wider border-y border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200">
                  <tr>
                    <th className="py-3 px-3">Ticket #</th>
                    <th className="py-3 px-3">Department</th>
                    <th className="py-3 px-3">Assigned Worker</th>
                    <th className="py-3 px-3">Severity</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Location</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {overdueTasks.map((rep) => {
                    const statusConfig = getStatusBadgeConfig(rep.status);
                    return (
                      <tr key={rep.id} className="hover:bg-slate-50/50">
                        <td className="py-3 px-3 font-mono font-bold text-slate-800 dark:text-slate-200">
                          #{rep.ticketNumber}
                        </td>
                        <td className="py-3 px-3 font-medium">{rep.department}</td>
                        <td className="py-3 px-3">{rep.assignedWorkerName || 'Queue Pending'}</td>
                        <td className="py-3 px-3 uppercase text-[10px] font-bold text-slate-700">
                          {rep.severity}
                        </td>
                        <td className="py-3 px-3">
                          <span className={cn('text-[10px] px-2 py-0.5 rounded-full font-semibold border', statusConfig.color)}>
                            {statusConfig.label}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-slate-400">
                          {rep.location.locality}, {rep.location.city}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* WORKER & OFFICER ACCREDITATIONS (Requirement 5 & 13) */}
        {activeTab === 'accreditations' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Review Field Personnel & Officer Verification Submissions
              </h2>
              <p className="text-xs text-slate-500">
                Verify employee credentials before granting access to citizen grievance triage and resolution sign-off.
              </p>
            </div>

            {pendingUsers.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                All field workers and officers are fully verified.
              </p>
            ) : (
              <div className="space-y-3">
                {pendingUsers.map((pendingUser) => (
                  <div
                    key={pendingUser.id}
                    className="p-4 rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50/40 dark:bg-amber-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <strong className="text-slate-900 dark:text-white text-sm">
                          {pendingUser.name}
                        </strong>
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-200 text-amber-900">
                          {pendingUser.roleLabel}
                        </span>
                      </div>
                      <p className="text-slate-500">
                        Email: {pendingUser.email} • Mobile: {pendingUser.phone}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Dept: <strong>{pendingUser.department}</strong> • Employee ID: <strong>{pendingUser.employeeId}</strong> • Proof: <strong>{pendingUser.idProofType} ({pendingUser.idProofMasked})</strong>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="primary"
                        leftIcon={<Check className="w-3.5 h-3.5" />}
                        isLoading={approvingUserId === pendingUser.id}
                        onClick={() => handleApproveUser(pendingUser.id)}
                      >
                        Approve Accreditation
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* AUDIT LOG TAB */}
        {activeTab === 'audit_logs' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Platform Security & Administrative Audit Trail
              </h2>
              <p className="text-xs text-slate-500">
                Immutable event logs tracking worker dispatches, SLA escalations, and credential authorizations.
              </p>
            </div>

            <div className="space-y-2.5">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-bold text-civic-700 dark:text-civic-400">
                        {log.action}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        Target: #{log.targetId}
                      </span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                      {log.details}
                    </p>
                    <div className="text-[11px] text-slate-400">
                      Authorized by: <strong>{log.actorName}</strong> ({log.actorRole})
                    </div>
                  </div>

                  <span className="text-[10px] text-slate-400 shrink-0 font-mono">
                    {formatDateTime(log.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
