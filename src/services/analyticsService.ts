import { CityMetrics } from '@/types/analytics';
import { simulateLatency, wrapResponse, ApiResponse, IS_MOCK_MODE, apiFetch } from './apiClient';

class AnalyticsService {
  async getCityMetrics(
    cityId: string,
    filters?: { category?: string; locality?: string; ward?: string; startDate?: string; endDate?: string }
  ): Promise<ApiResponse<CityMetrics>> {
    if (!IS_MOCK_MODE) {
      try {
        const queryParams = new URLSearchParams();
        if (filters?.category && filters.category !== 'all') queryParams.append('category', filters.category);
        if (filters?.locality && filters.locality !== 'all') queryParams.append('locality', filters.locality);
        if (filters?.ward && filters.ward !== 'all') queryParams.append('ward', filters.ward);
        if (filters?.startDate) queryParams.append('startDate', filters.startDate);
        if (filters?.endDate) queryParams.append('endDate', filters.endDate);

        const qs = queryParams.toString() ? `?${queryParams.toString()}` : '';
        const res = await apiFetch<CityMetrics>(`/analytics/${cityId.toLowerCase()}${qs}`);
        return res;
      } catch (e) {
        console.warn('Backend analytics fetch failed, returning zero baseline metrics', e);
      }
    }

    await simulateLatency(150);

    const emptyMetrics: CityMetrics = {
      cityId: cityId.toLowerCase(),
      cityName: cityId,
      state: 'India',
      lastUpdated: new Date().toISOString(),
      totalReports: 0,
      resolvedReports: 0,
      inProgressReports: 0,
      unresolvedReports: 0,
      overallResolutionRate: 0,
      averagePendingDays: 0,
      activeWorkersCount: 0,
      categories: [],
      wards: [],
      monthlyTrend: [],
      hotspots: [],
    };

    return wrapResponse(emptyMetrics);
  }
}

export const analyticsService = new AnalyticsService();
