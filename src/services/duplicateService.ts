import { DuplicateReportCandidate, ProblemCategory } from '@/types/report';
import { reportService } from './reportService';
import { simulateLatency, wrapResponse, ApiResponse, IS_MOCK_MODE, apiFetch } from './apiClient';

class DuplicateService {
  /**
   * Evaluates potential duplicate civic issues based on coordinates, category, and keyword overlap.
   */
  async findDuplicates(params: {
    title: string;
    description: string;
    category: ProblemCategory;
    lat: number;
    lng: number;
    city: string;
    maxDistanceMeters?: number;
  }): Promise<ApiResponse<DuplicateReportCandidate[]>> {
    if (!IS_MOCK_MODE) {
      try {
        const res = await apiFetch<DuplicateReportCandidate[]>('/problems/check-duplicates', {
          method: 'POST',
          body: JSON.stringify({
            title: params.title,
            description: params.description,
            category: params.category,
            lat: params.lat,
            lng: params.lng,
            cityId: params.city.toLowerCase(),
            maxDistanceMeters: params.maxDistanceMeters,
          }),
        });
        return res;
      } catch (e) {
        console.warn('Backend duplicate check failed, evaluating locally', e);
      }
    }

    await simulateLatency(300);

    const reportsRes = await reportService.getReports({ city: params.city });
    const allReports = reportsRes.data;

    const candidates: DuplicateReportCandidate[] = [];
    const maxDist = params.maxDistanceMeters || 1200; // 1.2 km radius check

    for (const rep of allReports) {
      // Don't flag resolved reports as duplicates for active issues unless within 24h
      if (rep.status === 'resolved' || rep.status === 'closed') continue;

      // Distance calculation in meters using equirectangular approximation
      const dLat = (rep.location.lat - params.lat) * (Math.PI / 180);
      const dLng = (rep.location.lng - params.lng) * (Math.PI / 180);
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(params.lat * (Math.PI / 180)) *
          Math.cos(rep.location.lat * (Math.PI / 180)) *
          Math.sin(dLng / 2) *
          Math.sin(dLng / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const distanceMeters = Math.round(6371000 * c);

      if (distanceMeters > maxDist) continue;

      let score = 0;
      const criteria: string[] = [];

      // Category matching
      if (rep.category === params.category) {
        score += 45;
        criteria.push(`Matching Category (${params.category.replace('_', ' ')})`);
      }

      // Proximity score
      if (distanceMeters < 150) {
        score += 40;
        criteria.push(`Very Close Proximity (~${distanceMeters}m away)`);
      } else if (distanceMeters < 500) {
        score += 25;
        criteria.push(`In Same Vicinity (~${distanceMeters}m away)`);
      } else {
        score += 10;
        criteria.push(`Same Ward/Neighborhood (~${distanceMeters}m away)`);
      }

      // Simple keyword matching
      const inputWords = `${params.title} ${params.description}`.toLowerCase().split(/\W+/).filter(w => w.length > 3);
      const repWords = `${rep.title} ${rep.description}`.toLowerCase().split(/\W+/).filter(w => w.length > 3);
      const commonWords = inputWords.filter(w => repWords.includes(w));

      if (commonWords.length >= 2) {
        score += Math.min(25, commonWords.length * 8);
        criteria.push(`Matching Keywords: "${commonWords.slice(0, 3).join(', ')}"`);
      }

      if (score >= 40) {
        candidates.push({
          report: rep,
          similarityScore: Math.min(98, score),
          distanceInMeters: distanceMeters,
          matchingCriteria: criteria,
        });
      }
    }

    candidates.sort((a, b) => b.similarityScore - a.similarityScore);
    return wrapResponse(candidates);
  }
}

export const duplicateService = new DuplicateService();
