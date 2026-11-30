import { reportService } from './reportService';
import { simulateLatency, wrapResponse, ApiResponse, IS_MOCK_MODE, apiFetch } from './apiClient';

class UpvoteService {
  async toggleUpvote(reportId: string): Promise<ApiResponse<{ hasUpvoted: boolean; newCount: number }>> {
    if (!IS_MOCK_MODE) {
      try {
        const res = await apiFetch<{ hasUpvoted: boolean; newCount: number }>(`/problems/${reportId}/upvote`, {
          method: 'POST',
        });
        return res;
      } catch (e) {
        console.warn('Backend upvote failed, falling back to local toggle', e);
      }
    }

    await simulateLatency(200);
    const reportRes = await reportService.getReportById(reportId);
    if (!reportRes.data) throw new Error('Report not found');

    const report = reportRes.data;
    const currentlyUpvoted = !!report.hasUserUpvoted;
    const nextUpvoted = !currentlyUpvoted;
    const newCount = currentlyUpvoted ? Math.max(0, report.upvotesCount - 1) : report.upvotesCount + 1;

    report.hasUserUpvoted = nextUpvoted;
    report.upvotesCount = newCount;

    return wrapResponse(
      { hasUpvoted: nextUpvoted, newCount },
      nextUpvoted ? 'Upvoted report to boost priority' : 'Removed upvote'
    );
  }
}

export const upvoteService = new UpvoteService();
