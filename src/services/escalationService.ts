import { apiFetch, ApiResponse } from './apiClient';
import { CivicReport, ExtensionRequestItem } from '@/types/report';
import { User } from '@/types/auth';

export interface SupervisorDashboardData {
  metrics: {
    totalTeamMembers: number;
    activeWorkOrders: number;
    escalatedTicketsCount: number;
    breachedTicketsCount: number;
    pendingExtensionsCount: number;
  };
  teamMembers: Array<
    User & {
      _count?: {
        problemsAssigned?: number;
      };
      workerProfile?: {
        currentWorkload: number;
      };
    }
  >;
  escalatedToMe: CivicReport[];
  teamComplaints: CivicReport[];
  pendingExtensions: ExtensionRequestItem[];
}

class EscalationService {
  async getOverdueComplaints(filter?: {
    departmentId?: string;
    severity?: string;
    status?: string;
    ward?: string;
  }): Promise<ApiResponse<CivicReport[]>> {
    const params = new URLSearchParams();
    if (filter?.departmentId) params.append('departmentId', filter.departmentId);
    if (filter?.severity) params.append('severity', filter.severity);
    if (filter?.status) params.append('status', filter.status);
    if (filter?.ward) params.append('ward', filter.ward);
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiFetch<CivicReport[]>(`/escalation/overdue${query}`);
  }

  async getSupervisorDashboard(): Promise<ApiResponse<SupervisorDashboardData>> {
    return apiFetch<SupervisorDashboardData>('/escalation/supervisor-dashboard');
  }

  async triggerOverdueCheck(): Promise<ApiResponse<{ processedCount: number }>> {
    return apiFetch<{ processedCount: number }>('/escalation/process-overdue', {
      method: 'POST',
    });
  }

  async emergencyEscalate(problemId: string, reason: string): Promise<ApiResponse<CivicReport>> {
    return apiFetch<CivicReport>('/escalation/emergency', {
      method: 'POST',
      body: JSON.stringify({ problemId, reason }),
    });
  }

  async pauseSla(problemId: string, reason: string): Promise<ApiResponse<CivicReport>> {
    return apiFetch<CivicReport>('/escalation/pause', {
      method: 'POST',
      body: JSON.stringify({ problemId, reason }),
    });
  }

  async resumeSla(problemId: string): Promise<ApiResponse<CivicReport>> {
    return apiFetch<CivicReport>('/escalation/resume', {
      method: 'POST',
      body: JSON.stringify({ problemId }),
    });
  }

  async assignTicket(problemId: string, workerId: string, reason?: string): Promise<ApiResponse<CivicReport>> {
    return apiFetch<CivicReport>('/escalation/assign', {
      method: 'POST',
      body: JSON.stringify({ problemId, workerId, reason }),
    });
  }

  async listExtensions(filter?: {
    problemId?: string;
    status?: string;
    departmentId?: string;
  }): Promise<ApiResponse<ExtensionRequestItem[]>> {
    const params = new URLSearchParams();
    if (filter?.problemId) params.append('problemId', filter.problemId);
    if (filter?.status) params.append('status', filter.status);
    if (filter?.departmentId) params.append('departmentId', filter.departmentId);
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiFetch<ExtensionRequestItem[]>(`/escalation/extensions${query}`);
  }

  async requestExtension(
    problemId: string,
    requestedHours: number,
    reason: string
  ): Promise<ApiResponse<ExtensionRequestItem>> {
    return apiFetch<ExtensionRequestItem>('/escalation/extensions/request', {
      method: 'POST',
      body: JSON.stringify({ problemId, requestedHours, reason }),
    });
  }

  async reviewExtension(
    requestId: string,
    status: 'approved' | 'rejected',
    reviewNotes?: string
  ): Promise<ApiResponse<ExtensionRequestItem>> {
    return apiFetch<ExtensionRequestItem>(`/escalation/extensions/${requestId}/review`, {
      method: 'POST',
      body: JSON.stringify({ status, reviewNotes }),
    });
  }
}

export const escalationService = new EscalationService();
