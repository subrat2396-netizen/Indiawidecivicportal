export interface CategoryStat {
  category: string;
  count: number;
  resolved: number;
  pending: number;
  percentage: number;
}

export interface WardStat {
  wardName: string;
  wardNumber: string;
  total: number;
  resolved: number;
  pending: number;
  resolutionRate: number; // percentage
  avgResolutionDays: number;
}

export interface TrendDataPoint {
  month: string;
  submitted: number;
  resolved: number;
  avgResolutionHours: number;
}

export interface HotspotPoint {
  id: string;
  lat: number;
  lng: number;
  intensity: number; // 0.1 - 1.0
  radiusMeters: number;
  category: string;
  locality: string;
  activeReportsCount: number;
}

export interface CityMetrics {
  cityId: string;
  cityName: string;
  state: string;
  lastUpdated: string;
  totalReports: number;
  resolvedReports: number;
  unresolvedReports: number;
  inProgressReports: number;
  overdueReports?: number;
  overallResolutionRate: number; // %
  averageResolutionHours?: number;
  averageResolutionDays?: number;
  averagePendingDays: number;
  activeWorkersCount: number;
  categories: CategoryStat[];
  wards: WardStat[];
  monthlyTrend: TrendDataPoint[];
  hotspots: HotspotPoint[];
}
