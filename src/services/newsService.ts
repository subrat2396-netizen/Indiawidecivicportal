import { NewsItem, NewsCategory, NewsSource } from '@/types/news';
import { simulateLatency, wrapResponse, ApiResponse, IS_MOCK_MODE, apiFetch } from './apiClient';

const SAVED_NEWS_STORAGE = 'fmc_saved_news_ids';
const FOLLOWED_SOURCES_STORAGE = 'fmc_followed_sources';

function getSavedIds(): string[] {
  try {
    const raw = localStorage.getItem(SAVED_NEWS_STORAGE);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error(e);
  }
  return [];
}

function getFollowedIds(): string[] {
  try {
    const raw = localStorage.getItem(FOLLOWED_SOURCES_STORAGE);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error(e);
  }
  return [];
}

class NewsService {
  private newsList: NewsItem[] = [];
  private sources: NewsSource[] = [];

  async getCityNews(params: {
    city: string;
    category?: NewsCategory | 'all';
    searchQuery?: string;
    onlySaved?: boolean;
    onlyEmergency?: boolean;
    sortBy?: 'latest' | 'oldest';
  }): Promise<ApiResponse<NewsItem[]>> {
    if (!IS_MOCK_MODE) {
      try {
        const queryParams = new URLSearchParams();
        if (params.city) queryParams.append('cityId', params.city);
        if (params.category && params.category !== 'all') queryParams.append('category', params.category);
        if (params.searchQuery) queryParams.append('searchQuery', params.searchQuery);
        if (params.onlyEmergency) queryParams.append('onlyEmergency', 'true');
        if (params.onlySaved) queryParams.append('onlySaved', 'true');

        const url = `/news${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
        return await apiFetch<NewsItem[]>(url);
      } catch (e) {
        console.warn('Backend news fetch failed, returning clean empty array', e);
        return wrapResponse<NewsItem[]>([]);
      }
    }

    await simulateLatency(200);

    let filtered = [...this.newsList];

    if (params.city && params.city !== 'all') {
      filtered = filtered.filter((n) => n.city.toLowerCase() === params.city.toLowerCase());
    }

    if (params.category && params.category !== 'all') {
      filtered = filtered.filter((n) => n.category === params.category);
    }

    if (params.onlyEmergency) {
      filtered = filtered.filter((n) => n.isEmergencyAlert || n.isOfficialNotice);
    }

    if (params.onlySaved) {
      const savedIds = getSavedIds();
      filtered = filtered.filter((n) => savedIds.includes(n.id));
    }

    if (params.searchQuery) {
      const q = params.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (n) =>
          n.headline.toLowerCase().includes(q) ||
          n.summary.toLowerCase().includes(q) ||
          n.sourceName.toLowerCase().includes(q)
      );
    }

    const savedIds = getSavedIds();
    filtered = filtered.map((n) => ({
      ...n,
      isSaved: savedIds.includes(n.id),
    }));

    if (params.sortBy === 'oldest') {
      filtered.sort((a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime());
    } else {
      filtered.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
    }

    return wrapResponse(filtered);
  }

  async getSources(): Promise<ApiResponse<NewsSource[]>> {
    await simulateLatency(100);
    const followedIds = getFollowedIds();
    const updated = this.sources.map((s) => ({
      ...s,
      isFollowed: followedIds.includes(s.id),
    }));
    return wrapResponse(updated);
  }

  async toggleSaveArticle(articleId: string): Promise<ApiResponse<boolean>> {
    const saved = getSavedIds();
    const index = saved.indexOf(articleId);
    let isNowSaved = false;

    if (index > -1) {
      saved.splice(index, 1);
    } else {
      saved.push(articleId);
      isNowSaved = true;
    }

    localStorage.setItem(SAVED_NEWS_STORAGE, JSON.stringify(saved));
    return wrapResponse(isNowSaved);
  }

  toggleSaveNews(articleId: string): Promise<ApiResponse<boolean>> {
    return this.toggleSaveArticle(articleId);
  }

  async toggleFollowSource(sourceId: string): Promise<ApiResponse<boolean>> {
    const followed = getFollowedIds();
    const index = followed.indexOf(sourceId);
    let isNowFollowed = false;

    if (index > -1) {
      followed.splice(index, 1);
    } else {
      followed.push(sourceId);
      isNowFollowed = true;
    }

    localStorage.setItem(FOLLOWED_SOURCES_STORAGE, JSON.stringify(followed));
    return wrapResponse(isNowFollowed);
  }
}

export const newsService = new NewsService();
