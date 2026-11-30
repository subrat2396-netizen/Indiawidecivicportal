export type NewsCategory =
  | 'city_news'
  | 'civic_issues'
  | 'traffic'
  | 'weather_alerts'
  | 'gov_notices'
  | 'events'
  | 'emergency_alerts'
  | 'newspaper_headlines';

export interface NewsItem {
  id: string;
  headline: string;
  summary: string;
  sourceName: string;
  sourceUrl: string;
  publishedAt: string;
  category: NewsCategory;
  city: string;
  locality?: string;
  thumbnailUrl?: string;
  isOfficialNotice: boolean;
  isEmergencyAlert: boolean;
  departmentIssuer?: string;
  relatedReportId?: string;
  relatedReportTitle?: string;
  readingTimeMinutes?: number;
  tags: string[];
}

export interface NewsSource {
  id: string;
  name: string;
  logoUrl?: string;
  type: 'government_gazette' | 'newspaper_licensed' | 'traffic_police' | 'met_department' | 'civic_portal';
  isOfficialGovt: boolean;
  isFollowed?: boolean;
}
