import { CommunityIdea, SimilarIdeaMatch, GovernmentResourceDetail } from '@/types/idea';
import { apiFetch, wrapResponse, ApiResponse, IS_MOCK_MODE } from './apiClient';

export interface IdeaFilterOptions {
  cityId?: string;
  district?: string;
  locality?: string;
  category?: string;
  ideaType?: string;
  status?: string;
  searchQuery?: string;
  sortBy?: 'most_upvoted' | 'most_discussed' | 'recent';
  onlyMyIdeas?: boolean;
}

class IdeaService {
  async getIdeas(options: IdeaFilterOptions = {}): Promise<ApiResponse<CommunityIdea[]>> {
    if (!IS_MOCK_MODE) {
      try {
        const queryParams = new URLSearchParams();
        if (options.cityId && options.cityId !== 'all') queryParams.append('cityId', options.cityId);
        if (options.category && options.category !== 'all') queryParams.append('category', options.category);
        if (options.ideaType && options.ideaType !== 'all') queryParams.append('ideaType', options.ideaType);
        if (options.status && options.status !== 'all') queryParams.append('status', options.status);
        if (options.locality && options.locality !== 'all') queryParams.append('locality', options.locality);
        if (options.searchQuery) queryParams.append('searchQuery', options.searchQuery);
        if (options.sortBy) queryParams.append('sortBy', options.sortBy);
        if (options.onlyMyIdeas) queryParams.append('onlyMyIdeas', 'true');

        const qs = queryParams.toString() ? `?${queryParams.toString()}` : '';
        const res = await apiFetch<CommunityIdea[]>(`/ideas${qs}`);
        return res;
      } catch (e) {
        console.warn('Backend ideas fetch failed', e);
      }
    }
    return wrapResponse([]);
  }

  async getIdeaById(id: string): Promise<ApiResponse<CommunityIdea>> {
    if (!IS_MOCK_MODE) {
      try {
        return await apiFetch<CommunityIdea>(`/ideas/${id}`);
      } catch (e) {
        console.warn('Backend idea details fetch failed', e);
      }
    }
    throw new Error('Idea not found');
  }

  async checkSimilar(params: {
    title: string;
    description: string;
    category: string;
    cityId: string;
    locality?: string;
  }): Promise<ApiResponse<SimilarIdeaMatch[]>> {
    if (!IS_MOCK_MODE) {
      try {
        return await apiFetch<SimilarIdeaMatch[]>('/ideas/check-similar', {
          method: 'POST',
          body: JSON.stringify(params),
        });
      } catch (e) {
        console.warn('Similar idea check failed', e);
      }
    }
    return wrapResponse([]);
  }

  async createIdea(payload: any): Promise<ApiResponse<CommunityIdea>> {
    return await apiFetch<CommunityIdea>('/ideas', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async toggleUpvote(id: string): Promise<ApiResponse<{ hasUpvoted: boolean; upvotesCount: number }>> {
    return await apiFetch<{ hasUpvoted: boolean; upvotesCount: number }>(`/ideas/${id}/upvote`, {
      method: 'POST',
    });
  }

  async toggleSave(id: string): Promise<ApiResponse<{ hasSaved: boolean; savesCount: number }>> {
    return await apiFetch<{ hasSaved: boolean; savesCount: number }>(`/ideas/${id}/save`, {
      method: 'POST',
    });
  }

  async addComment(
    ideaId: string,
    data: { comment: string; commentType?: string; parentId?: string }
  ): Promise<ApiResponse<any>> {
    return await apiFetch<any>(`/ideas/${ideaId}/comments`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async deleteComment(ideaId: string, commentId: string): Promise<ApiResponse<any>> {
    return await apiFetch<any>(`/ideas/${ideaId}/comments/${commentId}`, {
      method: 'DELETE',
    });
  }

  async reportComment(ideaId: string, commentId: string, reason: string): Promise<ApiResponse<any>> {
    return await apiFetch<any>(`/ideas/${ideaId}/comments/${commentId}/report`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  }

  async updateStatus(ideaId: string, data: any): Promise<ApiResponse<CommunityIdea>> {
    return await apiFetch<CommunityIdea>(`/ideas/${ideaId}/status`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async verifyResource(
    ideaId: string,
    data: Partial<GovernmentResourceDetail>
  ): Promise<ApiResponse<GovernmentResourceDetail>> {
    return await apiFetch<GovernmentResourceDetail>(`/ideas/${ideaId}/resource-verification`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async linkProblem(ideaId: string, problemId: string): Promise<ApiResponse<any>> {
    return await apiFetch<any>(`/ideas/${ideaId}/link-problem`, {
      method: 'POST',
      body: JSON.stringify({ problemId }),
    });
  }

  async getMetrics(cityId?: string): Promise<ApiResponse<any>> {
    const qs = cityId ? `?cityId=${cityId}` : '';
    return await apiFetch<any>(`/ideas/metrics${qs}`);
  }
}

export const ideaService = new IdeaService();
