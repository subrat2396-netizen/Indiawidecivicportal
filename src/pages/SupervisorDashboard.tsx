import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { escalationService, SupervisorDashboardData } from '@/services/escalationService';
import { CivicReport, ExtensionRequestItem } from '@/types/report';
import { User } from '@/types/auth';
import { SlaCountdownBadge } from '@/components/common/SlaCountdownBadge';
import { Button } from '@/components/common/Button';
import {
  Users,
  AlertTriangle,
  Clock,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  PauseCircle,
  PlayCircle,
  ArrowRight,
  RefreshCw,
  Search,
  Filter,
  UserCheck,
  Building,
  Phone,
  Mail,
  Flame,
} from 'lucide-react';

export const SupervisorDashboard: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<SupervisorDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'escalated' | 'team' | 'extensions' | 'all'>('escalated');
  const [searchQuery, setSearchQuery] = useState('');
  const [reassignModalOpen, setReassignModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<CivicReport | null>(null);
  const [targetWorkerId, setTargetWorkerId] = useState('');
  const [reassignReason, setReassignReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await escalationService.getSupervisorDashboard();
      setData(res.data);
    } catch (err) {
      console.error('Failed to load supervisor dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleReviewExtension = async (requestId: string, status: 'approved' | 'rejected') => {
    try {
      setActionLoading(true);
      const notes = reviewNotes[requestId] || '';
      await escalationService.reviewExtension(requestId, status, notes);
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handlePauseResumeSla = async (problem: CivicReport) => {
    try {
      setActionLoading(true);
      if (problem.isSlaPaused) {
        await escalationService.resumeSla(problem.id);
      } else {
        const reason = prompt('Enter approved reason for pausing SLA (e.g., site inaccessible, road closed):');
        if (!reason) return;
        await escalationService.pauseSla(problem.id, reason);
      }
      await loadData();
    } catch (err: any) {
      alert(err.message || 'SLA update failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReassignTicket = async () => {
    if (!selectedTicket || !targetWorkerId) return;
    try {
      setActionLoading(true);
      await escalationService.assignTicket(selectedTicket.id, targetWorkerId, reassignReason);
      setReassignModalOpen(false);
      setSelectedTicket(null);
      setTargetWorkerId('');
      setReassignReason('');
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Reassignment failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleTriggerOverdueScan = async () => {
    try {
      setActionLoading(true);
      const res = await escalationService.triggerOverdueCheck();
      alert(`SLA Scan Complete: ${res.data.processedCount} overdue ticket(s) updated.`);
      await loadData();
    } catch (err: any) {
      alert(err.message || 'Scan failed');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 text-civic-600 animate-spin" />
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
            Loading Supervisory Operations Console...
          </p>
        </div>
      </div>
    );
  }

  const metrics = data?.metrics || {
    totalTeamMembers: 0,
    activeWorkOrders: 0,
    escalatedTicketsCount: 0,
    breachedTicketsCount: 0,
    pendingExtensionsCount: 0,
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-6 sm:py-8 px-3 sm:px-6 lg:px-8 w-full min-w-0">
      <div className="max-w-7xl mx-auto space-y-6 w-full min-w-0">
        {/* Top Header Card */}
        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs w-full min-w-0">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 w-full min-w-0">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 shrink-0">
                  {user?.designation?.title || user?.roleLabel || 'Field Supervisor'}
                </span>
                <span className="text-xs text-slate-500 font-medium truncate">
                  {user?.department || 'Municipal Public Works'}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white break-words">
                Supervisory & Escalation Console
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 break-words">
                Oversee team workload, authorize SLA extension requests, and intervene on breached municipal tickets.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="outline"
                size="sm"
                onClick={handleTriggerOverdueScan}
                isLoading={actionLoading}
                leftIcon={<RefreshCw className="w-4 h-4" />}
              >
                Scan Overdue SLAs
              </Button>
              <Link to="/explore">
                <Button variant="secondary" size="sm">
                  City Map
                </Button>
              </Link>
            </div>
          </div>

          {/* Quick Metrics KPI Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 w-full min-w-0">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                <span>Team Members</span>
                <Users className="w-4 h-4 text-slate-400" />
              </div>
              <div className="text-xl font-extrabold text-slate-900 dark:text-white">
                {metrics.totalTeamMembers}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                <span>Active Orders</span>
                <Building className="w-4 h-4 text-slate-400" />
              </div>
              <div className="text-xl font-extrabold text-civic-600 dark:text-civic-400">
                {metrics.activeWorkOrders}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60">
              <div className="flex items-center justify-between text-xs text-amber-700 dark:text-amber-300 mb-1">
                <span>Escalated to Me</span>
                <ShieldAlert className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-xl font-extrabold text-amber-700 dark:text-amber-300">
                {metrics.escalatedTicketsCount}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60">
              <div className="flex items-center justify-between text-xs text-red-700 dark:text-red-300 mb-1">
                <span>SLA Breached</span>
                <AlertTriangle className="w-4 h-4 text-red-600" />
              </div>
              <div className="text-xl font-extrabold text-red-700 dark:text-red-400">
                {metrics.breachedTicketsCount}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 col-span-2 sm:col-span-1">
              <div className="flex items-center justify-between text-xs text-purple-700 dark:text-purple-300 mb-1">
                <span>Pending Extensions</span>
                <Clock className="w-4 h-4 text-purple-600" />
              </div>
              <div className="text-xl font-extrabold text-purple-700 dark:text-purple-300">
                {metrics.pendingExtensionsCount}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 space-x-4 overflow-x-auto scrollbar-none w-full min-w-0 pb-0.5">
          <button
            onClick={() => setActiveTab('escalated')}
            className={`pb-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'escalated'
                ? 'border-amber-600 text-amber-600 dark:text-amber-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>Escalated Tickets ({data?.escalatedToMe.length || 0})</span>
          </button>

          <button
            onClick={() => setActiveTab('extensions')}
            className={`pb-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'extensions'
                ? 'border-purple-600 text-purple-600 dark:text-purple-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Extension Requests ({data?.pendingExtensions.length || 0})</span>
          </button>

          <button
            onClick={() => setActiveTab('team')}
            className={`pb-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'team'
                ? 'border-civic-600 text-civic-600 dark:text-civic-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Team Members ({data?.teamMembers.length || 0})</span>
          </button>

          <button
            onClick={() => setActiveTab('all')}
            className={`pb-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'all'
                ? 'border-slate-800 dark:border-slate-200 text-slate-900 dark:text-white'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Building className="w-4 h-4" />
            <span>All Team Complaints ({data?.teamComplaints.length || 0})</span>
          </button>
        </div>

        {/* TAB 1: Escalated Complaints */}
        {activeTab === 'escalated' && (
          <div className="space-y-4">
            {data?.escalatedToMe && data.escalatedToMe.length > 0 ? (
              <div className="grid grid-cols-1 gap-4">
                {data.escalatedToMe.map((complaint) => (
                  <div
                    key={complaint.id}
                    className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900/60 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          #{complaint.ticketNumber}
                        </span>
                        <span className="px-2 py-0.5 rounded text-xs font-semibold uppercase bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300">
                          {complaint.severity}
                        </span>
                        <SlaCountdownBadge
                          resolutionDeadline={complaint.slaResolutionDeadline}
                          isEscalated={complaint.isEscalated}
                          escalationLevel={complaint.currentEscalationLevel}
                          isSlaPaused={complaint.isSlaPaused}
                          slaPauseReason={complaint.slaPauseReason}
                        />
                      </div>

                      <h3 className="font-bold text-base text-slate-900 dark:text-white">
                        {complaint.title}
                      </h3>
                      <p className="text-xs text-slate-500 line-clamp-2">
                        {complaint.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                        <span>Ward: <strong>{complaint.location.ward}</strong></span>
                        <span>Assigned: <strong>{complaint.assignedWorkerName || 'Unassigned'}</strong></span>
                        {complaint.escalations && complaint.escalations.length > 0 && (
                          <span className="text-amber-700 dark:text-amber-400 font-medium">
                            Latest Reason: {complaint.escalations[0].reason}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedTicket(complaint);
                          setReassignModalOpen(true);
                        }}
                      >
                        Reassign Ticket
                      </Button>
                      <Button
                        size="sm"
                        variant={complaint.isSlaPaused ? 'secondary' : 'outline'}
                        onClick={() => handlePauseResumeSla(complaint)}
                      >
                        {complaint.isSlaPaused ? 'Resume SLA' : 'Pause SLA'}
                      </Button>
                      <Link to={`/reports/${complaint.id}`}>
                        <Button size="sm" variant="primary" rightIcon={<ArrowRight className="w-4 h-4" />}>
                          Inspect
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  No Pending Escalations
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                  All active complaints assigned to your department/team are progressing within allowable SLA limits.
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Extension Requests */}
        {activeTab === 'extensions' && (
          <div className="space-y-4">
            {data?.pendingExtensions && data.pendingExtensions.length > 0 ? (
              <div className="grid grid-cols-1 gap-4">
                {data.pendingExtensions.map((req) => (
                  <div
                    key={req.id}
                    className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-purple-200 dark:border-purple-900/60 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs px-2 py-0.5 rounded bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300">
                          +{req.requestedHours} Hours Requested
                        </span>
                        <span className="text-xs text-slate-500 font-mono">
                          Ticket: #{req.ticketNumber || req.problemId?.slice(0, 8)}
                        </span>
                      </div>

                      <div className="text-sm font-semibold text-slate-900 dark:text-white">
                        Technician: {req.workerName || 'Assigned Worker'}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700">
                        &ldquo;{req.reason}&rdquo;
                      </p>

                      <div className="text-[11px] text-slate-400">
                        Submitted: {new Date(req.createdAt).toLocaleString()}
                      </div>

                      <div className="mt-2">
                        <input
                          type="text"
                          placeholder="Supervisor review notes (optional)..."
                          value={reviewNotes[req.id] || ''}
                          onChange={(e) =>
                            setReviewNotes({ ...reviewNotes, [req.id]: e.target.value })
                          }
                          className="w-full max-w-md px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => handleReviewExtension(req.id, 'approved')}
                        isLoading={actionLoading}
                        leftIcon={<CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                      >
                        Approve (+{req.requestedHours}h)
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleReviewExtension(req.id, 'rejected')}
                        isLoading={actionLoading}
                        leftIcon={<XCircle className="w-4 h-4 text-red-500" />}
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <Clock className="w-12 h-12 text-purple-400 mx-auto mb-3" />
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  No Pending Extension Requests
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                  Your field crew hasn&apos;t filed any pending requests for additional resolution time.
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Team Members Workload */}
        {activeTab === 'team' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data?.teamMembers.map((member) => (
                <div
                  key={member.id}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                        {member.name}
                      </h4>
                      <p className="text-xs text-civic-600 dark:text-civic-400 font-medium">
                        {member.designation?.title || member.roleLabel}
                      </p>
                      <p className="text-[11px] text-slate-400">Ward: {member.ward || 'Central'}</p>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-bold px-2 py-1 rounded bg-civic-50 text-civic-700 dark:bg-civic-950 dark:text-civic-300">
                        {member._count?.problemsAssigned || member.workerProfile?.currentWorkload || 0} tasks
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5" />
                      <span>{member.phone}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5" />
                      <span className="truncate">{member.email}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: All Team Complaints */}
        {activeTab === 'all' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3">
              {data?.teamComplaints.map((c) => (
                <div
                  key={c.id}
                  className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4"
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
                        #{c.ticketNumber}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded uppercase font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {c.category}
                      </span>
                      <SlaCountdownBadge
                        resolutionDeadline={c.slaResolutionDeadline}
                        isEscalated={c.isEscalated}
                        isSlaPaused={c.isSlaPaused}
                      />
                    </div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                      {c.title}
                    </h4>
                    <p className="text-xs text-slate-500">
                      Assigned to: <strong>{c.assignedWorkerName || 'Queue'}</strong> • Ward: {c.location.ward}
                    </p>
                  </div>

                  <Link to={`/reports/${c.id}`}>
                    <Button size="sm" variant="outline" rightIcon={<ArrowRight className="w-4 h-4" />}>
                      Details
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reassignment Modal */}
        {reassignModalOpen && selectedTicket && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                Reassign Work Order #{selectedTicket.ticketNumber}
              </h3>
              <p className="text-xs text-slate-500">
                Assign this escalated ticket to a qualified technician with lower workload.
              </p>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Select Field Worker
                </label>
                <select
                  value={targetWorkerId}
                  onChange={(e) => setTargetWorkerId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                >
                  <option value="">-- Choose technician --</option>
                  {data?.teamMembers.map((tm) => (
                    <option key={tm.id} value={tm.id}>
                      {tm.name} ({tm.designation?.title || tm.roleLabel}) — {tm._count?.problemsAssigned || 0} active tasks
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Reassignment Reason
                </label>
                <input
                  type="text"
                  placeholder="e.g. Current technician overloaded; emergency reassignment"
                  value={reassignReason}
                  onChange={(e) => setReassignReason(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <Button variant="outline" size="sm" onClick={() => setReassignModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleReassignTicket}
                  disabled={!targetWorkerId}
                  isLoading={actionLoading}
                >
                  Confirm Reassignment
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
