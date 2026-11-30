import { CivicReport, ReportFilterOptions, ReportStatus, WorkerFeedback, ResolutionProof } from '@/types/report';
import { simulateLatency, wrapResponse, ApiResponse, IS_MOCK_MODE, apiFetch } from './apiClient';

const STORAGE_KEY = 'fmc_reports_db';

function getStoredReports(): CivicReport[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed reading reports cache', e);
  }
  return [];
}

function saveStoredReports(reports: CivicReport[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
  } catch (e) {
    console.error('Failed saving reports cache', e);
  }
}

class ReportService {
  private reports: CivicReport[] = getStoredReports();

  async getReports(options: ReportFilterOptions = {}): Promise<ApiResponse<CivicReport[]>> {
    if (!IS_MOCK_MODE) {
      try {
        const queryParams = new URLSearchParams();
        if (options.city && options.city !== 'all') queryParams.append('cityId', options.city);
        if (options.category && options.category !== 'all') queryParams.append('category', options.category);
        if (options.status && options.status !== 'all') queryParams.append('status', options.status);
        if (options.severity && options.severity !== 'all') queryParams.append('severity', options.severity);
        if (options.locality) queryParams.append('locality', options.locality);
        if (options.searchQuery) queryParams.append('searchQuery', options.searchQuery);
        if (options.sortBy) queryParams.append('sortBy', options.sortBy);
        if (options.onlyMyReports) queryParams.append('onlyMyReports', 'true');
        if (options.onlyUpvoted) queryParams.append('onlyUpvoted', 'true');
        if (options.lat !== undefined && options.lng !== undefined) {
          queryParams.append('lat', options.lat.toString());
          queryParams.append('lng', options.lng.toString());
          if (options.radiusKm) queryParams.append('radiusMeters', (options.radiusKm * 1000).toString());
        }

        const url = `/problems${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
        return await apiFetch<CivicReport[]>(url);
      } catch (e) {
        console.warn('Backend problems fetch failed, returning clean empty array', e);
        return wrapResponse<CivicReport[]>([]);
      }
    }

    await simulateLatency(150);
    this.reports = getStoredReports();

    let filtered = [...this.reports];

    if (options.city && options.city !== 'all') {
      filtered = filtered.filter((r) => r.location.city.toLowerCase() === options.city?.toLowerCase());
    }

    if (options.category && options.category !== 'all') {
      filtered = filtered.filter((r) => r.category === options.category);
    }

    if (options.status && options.status !== 'all') {
      filtered = filtered.filter((r) => r.status === options.status);
    }

    if (options.severity && options.severity !== 'all') {
      filtered = filtered.filter((r) => r.severity === options.severity);
    }

    if (options.locality) {
      filtered = filtered.filter((r) =>
        r.location.locality.toLowerCase().includes(options.locality!.toLowerCase())
      );
    }

    if (options.searchQuery) {
      const q = options.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.ticketNumber.toLowerCase().includes(q) ||
          r.location.address.toLowerCase().includes(q)
      );
    }

    if (options.sortBy === 'upvotes') {
      filtered.sort((a, b) => b.upvotesCount - a.upvotesCount);
    } else if (options.sortBy === 'pending') {
      filtered.sort((a, b) => (a.status === 'resolved' ? 1 : -1));
    } else if (options.sortBy === 'severity') {
      const severityOrder: Record<string, number> = { critical: 4, high: 3, medium: 2, low: 1 };
      filtered.sort((a, b) => (severityOrder[b.severity] || 0) - (severityOrder[a.severity] || 0));
    } else {
      // Default: newest
      filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return wrapResponse(filtered);
  }

  async getReportById(id: string): Promise<ApiResponse<CivicReport | null>> {
    if (!IS_MOCK_MODE) {
      try {
        return await apiFetch<CivicReport>(`/problems/${id}`);
      } catch (e) {
        console.warn('Backend problem fetch failed', e);
        return wrapResponse<CivicReport | null>(null);
      }
    }

    await simulateLatency(150);
    this.reports = getStoredReports();
    const found = this.reports.find((r) => r.id === id) || null;
    return wrapResponse(found);
  }

  async createReport(
    reportData: Omit<CivicReport, 'id' | 'ticketNumber' | 'createdAt' | 'updatedAt' | 'timeline' | 'upvotesCount' | 'hasUserUpvoted'> & {
      status?: ReportStatus;
    }
  ): Promise<ApiResponse<CivicReport>> {
    if (!IS_MOCK_MODE) {
      try {
        return await apiFetch<CivicReport>('/problems', {
          method: 'POST',
          body: JSON.stringify({
            title: reportData.title,
            description: reportData.description,
            category: reportData.category,
            severity: reportData.severity,
            lat: reportData.location.lat,
            lng: reportData.location.lng,
            address: reportData.location.address,
            landmark: reportData.location.landmark,
            locality: reportData.location.locality,
            ward: reportData.location.ward,
            cityId: reportData.location.city.toLowerCase(),
            approxPeopleAffected: reportData.approxPeopleAffected,
            mediaUrls: reportData.mediaUrls,
            mediaItems: reportData.mediaItems,
          }),
        });
      } catch (e: any) {
        throw new Error(e?.message || 'Failed to submit problem to server.');
      }
    }

    await simulateLatency(300);
    this.reports = getStoredReports();

    const timestamp = new Date().toISOString();
    const cityCode = reportData.location.city.slice(0, 3).toUpperCase();
    const randomTicketNum = Math.floor(1000 + Math.random() * 9000);
    const newTicket = `${cityCode}-${new Date().getFullYear()}-${randomTicketNum}`;

    const newReport: CivicReport = {
      ...reportData,
      id: `rep-${Date.now()}`,
      ticketNumber: newTicket,
      status: reportData.status || 'submitted',
      createdAt: timestamp,
      updatedAt: timestamp,
      upvotesCount: 1,
      hasUserUpvoted: true,
      timeline: [
        {
          id: `tl-${Date.now()}`,
          status: 'submitted',
          title: 'Ticket Submitted',
          description: `Problem registered by citizen. Municipal SLA clock started for ${reportData.location.city}.`,
          timestamp,
          actorRole: 'Citizen',
          actorName: 'Citizen Reporter',
          isPublic: true,
        },
      ],
    };

    this.reports.unshift(newReport);
    saveStoredReports(this.reports);

    return wrapResponse(newReport, 'Report successfully lodged on local cache.');
  }

  async toggleUpvote(reportId: string): Promise<ApiResponse<{ upvotesCount: number; hasUpvoted: boolean }>> {
    if (!IS_MOCK_MODE) {
      try {
        return await apiFetch<{ upvotesCount: number; hasUpvoted: boolean }>(`/problems/${reportId}/upvote`, {
          method: 'POST',
        });
      } catch (e) {
        console.warn('Backend upvote failed, falling back to local', e);
      }
    }

    await simulateLatency(100);
    this.reports = getStoredReports();
    const report = this.reports.find((r) => r.id === reportId);
    if (!report) {
      throw new Error('Report not found');
    }

    if (report.hasUserUpvoted) {
      report.upvotesCount = Math.max(0, report.upvotesCount - 1);
      report.hasUserUpvoted = false;
    } else {
      report.upvotesCount += 1;
      report.hasUserUpvoted = true;
    }

    saveStoredReports(this.reports);

    return wrapResponse({
      upvotesCount: report.upvotesCount,
      hasUpvoted: !!report.hasUserUpvoted,
    });
  }

  async updateReportStatus(
    reportId: string,
    newStatus: ReportStatus,
    notes?: string,
    actorRole?: string,
    actorName?: string,
    assignedWorkerId?: string
  ): Promise<ApiResponse<CivicReport>> {
    if (!IS_MOCK_MODE) {
      try {
        return await apiFetch<CivicReport>(`/officer/triage/${reportId}/dispatch`, {
          method: 'PATCH',
          body: JSON.stringify({
            status: newStatus,
            workerId: assignedWorkerId,
            notes,
          }),
        });
      } catch (e) {
        console.warn('Backend dispatch failed, falling back to local', e);
      }
    }

    await simulateLatency(200);
    this.reports = getStoredReports();
    const report = this.reports.find((r) => r.id === reportId);
    if (!report) throw new Error('Report not found');

    report.status = newStatus;
    report.updatedAt = new Date().toISOString();
    if (assignedWorkerId) report.assignedWorkerId = assignedWorkerId;

    report.timeline.push({
      id: `tl-${Date.now()}`,
      status: newStatus,
      title: `Status Updated to ${newStatus.replace('_', ' ').toUpperCase()}`,
      description: notes || `Grievance status changed to ${newStatus}.`,
      timestamp: report.updatedAt,
      actorRole: actorRole || 'Municipal Official',
      actorName: actorName || 'Ward Engineer',
      isPublic: true,
    });

    saveStoredReports(this.reports);
    return wrapResponse(report);
  }

  async updateStatus(
    reportId: string,
    newStatus: ReportStatus,
    notes?: string,
    assignedWorkerId?: string
  ): Promise<ApiResponse<CivicReport>> {
    return this.updateReportStatus(reportId, newStatus, notes, 'Municipal Official', 'Ward Engineer', assignedWorkerId);
  }

  async requestReopening(reportId: string, reason: string, citizenName: string): Promise<ApiResponse<CivicReport>> {
    return this.updateReportStatus(
      reportId,
      'reopened',
      `Citizen reopened ticket: "${reason}". Reopened for verification.`,
      'Citizen',
      citizenName
    );
  }

  async uploadResolutionProof(
    reportId: string,
    proof: ResolutionProof,
    workerName?: string
  ): Promise<ApiResponse<CivicReport>> {
    if (!IS_MOCK_MODE) {
      try {
        await apiFetch(`/worker/tasks/${reportId}/proof`, {
          method: 'POST',
          body: JSON.stringify(proof),
        });
      } catch (e) {
        console.warn('Backend proof upload failed, falling back to local', e);
      }
    }

    await simulateLatency(250);
    this.reports = getStoredReports();
    const report = this.reports.find((r) => r.id === reportId);
    if (!report) throw new Error('Report not found');

    report.status = 'resolved';
    report.resolutionProof = proof;
    report.updatedAt = new Date().toISOString();

    report.timeline.push({
      id: `tl-${Date.now()}`,
      status: 'resolved',
      title: 'Resolution Evidence Submitted',
      description: proof.workerNotes || 'Photographic before/after verification attached. Problem resolved.',
      timestamp: report.updatedAt,
      actorRole: 'Field Worker',
      actorName: workerName || 'Assigned Worker',
      isPublic: true,
    });

    saveStoredReports(this.reports);
    return wrapResponse(report);
  }

  async submitFeedback(feedback: WorkerFeedback): Promise<ApiResponse<boolean>> {
    await simulateLatency(200);
    return wrapResponse(true, 'Feedback submitted successfully.');
  }

  async submitProof(proof: ResolutionProof, reportId?: string): Promise<ApiResponse<boolean>> {
    if (reportId) {
      await this.uploadResolutionProof(reportId, proof);
    }
    return wrapResponse(true, 'Resolution proof saved successfully.');
  }

  async disputeResolution(reportId: string, reason: string): Promise<ApiResponse<CivicReport>> {
    if (!IS_MOCK_MODE) {
      return await apiFetch<CivicReport>(`/problems/${reportId}/dispute`, {
        method: 'POST',
        body: JSON.stringify({ reason }),
      });
    }

    return this.updateReportStatus(
      reportId,
      'reopened',
      `Citizen disputed resolution: "${reason}"`,
      'Citizen',
      'Citizen Reporter'
    );
  }

  async findDuplicateCandidates(params: {
    category: string;
    lat: number;
    lng: number;
    cityId: string;
    title: string;
    description: string;
  }): Promise<ApiResponse<CivicReport[]>> {
    if (!IS_MOCK_MODE) {
      try {
        return await apiFetch<CivicReport[]>('/problems/check-duplicates', {
          method: 'POST',
          body: JSON.stringify(params),
        });
      } catch (e) {
        console.warn('Backend duplicate check failed, falling back to local', e);
      }
    }

    await simulateLatency(200);
    return wrapResponse([]);
  }
}

export const reportService = new ReportService();
