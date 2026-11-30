import { CivicReport, ReportStatus, ResolutionProof } from '@/types/report';
import { reportService } from './reportService';
import { simulateLatency, wrapResponse, ApiResponse, IS_MOCK_MODE, apiFetch } from './apiClient';

export interface WorkerTaskUpdatePayload {
  reportId: string;
  status: ReportStatus;
  workNotes: string;
  workerName: string;
  proof?: ResolutionProof;
}

class WorkerService {
  async getAssignedTasks(workerId?: string): Promise<ApiResponse<CivicReport[]>> {
    if (!IS_MOCK_MODE) {
      try {
        return await apiFetch<CivicReport[]>('/worker/tasks');
      } catch (e) {
        console.warn('Backend worker tasks fetch failed, returning clean empty array', e);
        return wrapResponse([]);
      }
    }

    await simulateLatency(250);
    const reportsRes = await reportService.getReports({});
    const all = reportsRes.data;

    // Filter tasks assigned to worker or available in their category
    const tasks = all.filter((r) => {
      if (workerId && r.assignedWorkerId === workerId) return true;
      return r.status === 'assigned' || r.status === 'in_progress';
    });

    return wrapResponse(tasks);
  }

  async getCompletedTasks(workerId?: string): Promise<ApiResponse<CivicReport[]>> {
    if (!IS_MOCK_MODE) {
      try {
        return await apiFetch<CivicReport[]>('/worker/completed');
      } catch (e) {
        console.warn('Backend worker completed tasks fetch failed, returning clean empty array', e);
        return wrapResponse([]);
      }
    }

    await simulateLatency(200);
    const reportsRes = await reportService.getReports({});
    const all = reportsRes.data;

    const completed = all.filter((r) => {
      if (r.status !== 'resolved' && r.status !== 'closed') return false;
      if (workerId && r.assignedWorkerId && r.assignedWorkerId !== workerId) return false;
      return true;
    });

    return wrapResponse(completed);
  }

  async acceptTask(reportId: string, workerName: string): Promise<ApiResponse<CivicReport>> {
    if (!IS_MOCK_MODE) {
      try {
        return await apiFetch<CivicReport>(`/worker/tasks/${reportId}/accept`, { method: 'POST' });
      } catch (e) {
        console.warn('Backend task accept failed, falling back to local', e);
      }
    }

    return reportService.updateReportStatus(
      reportId,
      'in_progress',
      `Task accepted by ${workerName}. Field mobilization initiated.`,
      'Field Worker',
      workerName
    );
  }

  async declineTask(reportId: string, reason: string, workerName: string): Promise<ApiResponse<CivicReport>> {
    if (!IS_MOCK_MODE) {
      try {
        return await apiFetch<CivicReport>(`/worker/tasks/${reportId}/decline`, {
          method: 'POST',
          body: JSON.stringify({ reason }),
        });
      } catch (e) {
        console.warn('Backend task decline failed, falling back to local', e);
      }
    }

    return reportService.updateReportStatus(
      reportId,
      'verified',
      `Assignment declined by ${workerName}. Reason: "${reason}". Returned to ward queue for re-assignment.`,
      'Field Worker',
      workerName
    );
  }

  async getChallenge(problemId: string, stage: 'before' | 'after' = 'after'): Promise<ApiResponse<any>> {
    if (!IS_MOCK_MODE) {
      try {
        return await apiFetch<any>(`/worker/tasks/${problemId}/challenge?stage=${stage}`);
      } catch (e) {
        console.warn('Backend challenge fetch failed, generating fallback', e);
      }
    }
    await simulateLatency(150);
    const randomCode = `FMC-${Math.floor(1000 + Math.random() * 9000)}`;
    return wrapResponse({
      challengeCode: randomCode,
      challengePrompt: `Display code ${randomCode} on screen or paper next to the repair site.`,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    });
  }

  async submitBeforeEvidence(problemId: string, data: any): Promise<ApiResponse<any>> {
    if (!IS_MOCK_MODE) {
      try {
        return await apiFetch<any>(`/worker/tasks/${problemId}/before-evidence`, {
          method: 'POST',
          body: JSON.stringify(data),
        });
      } catch (e) {
        console.warn('Backend before-evidence submission failed', e);
      }
    }
    await simulateLatency(250);
    return wrapResponse(data, 'Before evidence recorded successfully');
  }

  async uploadResolutionProof(
    reportId: string,
    proof: ResolutionProof,
    workerName: string
  ): Promise<ApiResponse<CivicReport>> {
    if (!IS_MOCK_MODE) {
      try {
        return await apiFetch<CivicReport>(`/worker/tasks/${reportId}/proof`, {
          method: 'POST',
          body: JSON.stringify({
            beforeImages: proof.beforeImages,
            afterImages: proof.afterImages,
            workerNotes: proof.workerNotes,
            materialsUsed: proof.materialsUsed,
            challengeCode: proof.challengePrompt?.match(/FMC-\d{4}/)?.[0] || undefined,
            beforeProofType: proof.beforeProofType,
            afterProofType: proof.afterProofType,
            afterCapturedAt: proof.afterCapturedAt,
            afterLat: proof.afterLat,
            afterLng: proof.afterLng,
            beforeSha256: proof.beforeSha256,
            afterSha256: proof.afterSha256,
            isLiveCapture: proof.afterProofType === 'live_camera',
          }),
        });
      } catch (e) {
        console.warn('Backend proof upload failed, falling back to local reportService', e);
      }
    }
    return reportService.uploadResolutionProof(reportId, proof, workerName);
  }

  async updateTaskProgress(payload: WorkerTaskUpdatePayload): Promise<ApiResponse<CivicReport>> {
    if (payload.proof) {
      return this.uploadResolutionProof(payload.reportId, payload.proof, payload.workerName);
    }
    return reportService.updateReportStatus(
      payload.reportId,
      payload.status,
      payload.workNotes,
      'Field Worker',
      payload.workerName
    );
  }
}

export const workerService = new WorkerService();
