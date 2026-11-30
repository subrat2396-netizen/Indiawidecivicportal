import { CivicReport, ReportSeverity, ReportStatus } from '@/types/report';
import { User } from '@/types/auth';
import { reportService } from './reportService';
import { simulateLatency, wrapResponse, ApiResponse, IS_MOCK_MODE, apiFetch } from './apiClient';

export interface AuditLogEntry {
  id: string;
  action: string;
  targetId: string;
  targetType: 'report' | 'user' | 'city' | 'department';
  actorName: string;
  actorRole: string;
  timestamp: string;
  details: string;
}

class DepartmentService {
  private auditLogs: AuditLogEntry[] = [];

  async getPendingVerificationQueue(): Promise<ApiResponse<CivicReport[]>> {
    if (!IS_MOCK_MODE) {
      try {
        return await apiFetch<CivicReport[]>('/officer/triage');
      } catch (e) {
        console.warn('Backend officer triage queue fetch failed, falling back to local', e);
      }
    }

    await simulateLatency(200);
    const res = await reportService.getReports({});
    const queue = res.data.filter(
      (r) => r.status === 'submitted' || r.status === 'under_review' || r.status === 'reopened'
    );
    return wrapResponse(queue);
  }

  async verifyReport(
    reportId: string,
    verifiedSeverity: ReportSeverity,
    targetDepartment: string,
    assignedWorkerId: string,
    assignedWorkerName: string,
    officerName: string
  ): Promise<ApiResponse<CivicReport>> {
    if (!IS_MOCK_MODE) {
      try {
        const res = await apiFetch<CivicReport>(`/officer/problems/${reportId}/dispatch`, {
          method: 'POST',
          body: JSON.stringify({
            targetSeverity: verifiedSeverity,
            assignedWorkerId,
          }),
        });
        return res;
      } catch (e) {
        console.warn('Backend verify & dispatch failed, updating local state', e);
      }
    }

    await simulateLatency(300);
    const reportRes = await reportService.getReportById(reportId);
    if (!reportRes.data) throw new Error('Report not found');

    const report = reportRes.data;
    report.status = 'assigned';
    report.severity = verifiedSeverity;
    report.department = targetDepartment;
    report.assignedWorkerId = assignedWorkerId;
    report.assignedWorkerName = assignedWorkerName;
    report.assignedAt = new Date().toISOString();

    report.timeline.push({
      id: `tl-${Date.now()}`,
      status: 'assigned',
      title: 'Report Verified & Field Crew Dispatched',
      description: `Verified by ${officerName}. Priority set to ${verifiedSeverity.toUpperCase()}. Dispatched to: ${assignedWorkerName} (${targetDepartment}).`,
      timestamp: new Date().toISOString(),
      actorRole: 'Civic Officer',
      actorName: officerName,
      isPublic: true,
    });

    this.auditLogs.unshift({
      id: `log-${Date.now()}`,
      action: 'REPORT_DISPATCHED',
      targetId: report.id,
      targetType: 'report',
      actorName: officerName,
      actorRole: 'Civic Officer',
      timestamp: new Date().toISOString(),
      details: `Ticket #${report.ticketNumber} verified and assigned to ${assignedWorkerName}`,
    });

    return wrapResponse(report, 'Report verified and assigned to worker');
  }

  async rejectReport(reportId: string, reason: string, officerName: string): Promise<ApiResponse<CivicReport>> {
    if (!IS_MOCK_MODE) {
      try {
        return await apiFetch<CivicReport>(`/officer/problems/${reportId}/reject`, {
          method: 'POST',
          body: JSON.stringify({ reason }),
        });
      } catch (e) {
        console.warn('Backend report reject failed, updating local state', e);
      }
    }

    await simulateLatency(250);
    return reportService.updateReportStatus(
      reportId,
      'rejected',
      `Report rejected by municipal officer. Reason: "${reason}". If you believe this is incorrect, you may request a review.`,
      'Civic Officer',
      officerName
    );
  }

  async requestMoreInfo(reportId: string, question: string, officerName: string): Promise<ApiResponse<CivicReport>> {
    await simulateLatency(200);
    return reportService.updateReportStatus(
      reportId,
      'under_review',
      `Officer requested more details: "${question}". Citizen notification dispatched.`,
      'Civic Officer',
      officerName
    );
  }

  async getAvailableWorkers(): Promise<ApiResponse<User[]>> {
    if (!IS_MOCK_MODE) {
      try {
        return await apiFetch<User[]>('/officer/workers');
      } catch (e) {
        console.warn('Backend available workers fetch failed, returning clean empty array', e);
      }
    }

    await simulateLatency(150);
    return wrapResponse([]);
  }

  async getPendingUserVerifications(): Promise<ApiResponse<User[]>> {
    if (!IS_MOCK_MODE) {
      try {
        return await apiFetch<User[]>('/admin/accreditations');
      } catch (e) {
        console.warn('Backend pending accreditations fetch failed, returning clean empty array', e);
      }
    }

    await simulateLatency(200);
    return wrapResponse([]);
  }

  async approveUserVerification(userId: string, adminName: string): Promise<ApiResponse<boolean>> {
    if (!IS_MOCK_MODE) {
      try {
        await apiFetch(`/admin/accreditations/${userId}/approve`, { method: 'POST' });
      } catch (e) {
        console.warn('Backend accreditation approval failed, updating local state', e);
      }
    }

    await simulateLatency(250);
    this.auditLogs.unshift({
      id: `log-${Date.now()}`,
      action: 'USER_VERIFICATION_APPROVED',
      targetId: userId,
      targetType: 'user',
      actorName: adminName,
      actorRole: 'Super Admin',
      timestamp: new Date().toISOString(),
      details: `Accreditation approved for worker/officer ${userId}.`,
    });
    return wrapResponse(true, 'User credentials successfully verified');
  }

  async getAuditLogs(): Promise<ApiResponse<AuditLogEntry[]>> {
    if (!IS_MOCK_MODE) {
      try {
        return await apiFetch<AuditLogEntry[]>('/admin/audit-logs');
      } catch (e) {
        console.warn('Backend audit logs fetch failed, falling back to local', e);
      }
    }

    await simulateLatency(150);
    return wrapResponse(this.auditLogs);
  }

  async getManualReviewQueue(): Promise<ApiResponse<any[]>> {
    if (!IS_MOCK_MODE) {
      try {
        return await apiFetch<any[]>('/officer/reviews');
      } catch (e) {
        console.warn('Backend officer reviews queue fetch failed', e);
        return wrapResponse([]);
      }
    }
    await simulateLatency(200);
    return wrapResponse([]);
  }

  async reviewResolutionProof(
    proofIdOrProblemId: string,
    decision: 'approve' | 'reject' | 'request_recapture',
    remarks: string
  ): Promise<ApiResponse<any>> {
    if (!IS_MOCK_MODE) {
      return await apiFetch<any>(`/officer/reviews/${proofIdOrProblemId}/decision`, {
        method: 'POST',
        body: JSON.stringify({ decision, remarks }),
      });
    }
    await simulateLatency(250);
    return wrapResponse({ success: true, decision });
  }
}

export const departmentService = new DepartmentService();
