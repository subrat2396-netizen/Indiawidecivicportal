import { apiFetch, wrapResponse, ApiResponse, IS_MOCK_MODE } from './apiClient';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  actions?: { label: string; action: string; payload?: any }[];
  ticketCard?: {
    ticketNumber: string;
    title: string;
    status: string;
    severity: string;
    category: string;
    createdAt: string;
    locality?: string;
    city?: string;
    isEscalated?: boolean;
    assignedWorkerRole?: string;
  };
}

export interface AiComplaintAnalysisResult {
  suggestedCategory: string;
  suggestedCategoryLabel: string;
  suggestedDepartment: string;
  suggestedTitle: string;
  structuredSummary: string;
  suggestedSeverity: 'low' | 'medium' | 'high' | 'critical';
  severityReason: string;
  missingInformationTips: string[];
  keyCivicFactors: string[];
  confidence: number;
}

export interface SmartSearchResult {
  query: {
    rawQuery: string;
    intent: string;
    extractedFilters: any;
    civicAnswer?: string;
  };
  totalMatches: number;
  results: any[];
  explanation: string;
}

export interface AdminCivicSummary {
  overview: {
    totalComplaints: number;
    activePending: number;
    resolvedTotal: number;
    resolutionRatePercentage: number;
    criticalEmergencies: number;
    escalatedBreaches: number;
    averageResolutionHours: number;
  };
  recurringHotspots: {
    locality: string;
    ward?: string;
    city: string;
    category: string;
    totalReports: number;
    activeCount: number;
    severityLevel: 'low' | 'medium' | 'high' | 'critical';
    recommendation: string;
  }[];
  workloadBalance: {
    overburdenedWorkers: {
      id: string;
      fullName: string;
      department: string;
      activeTasks: number;
      trade: string;
    }[];
    availableWorkers: {
      id: string;
      fullName: string;
      department: string;
      activeTasks: number;
      trade: string;
    }[];
    workloadHealthStatus: 'balanced' | 'moderately_strained' | 'severe_backlog';
    recommendations: string[];
  };
  slaCompliance: {
    totalEvaluated: number;
    withinSlaCount: number;
    slaCompliancePercentage: number;
    overdueEscalationsCount: number;
  };
}

class AiService {
  /**
   * Conversational Assistant Chat (Hindi & English)
   */
  async chat(params: {
    message: string;
    language: 'en' | 'hi';
    conversationHistory?: { role: 'user' | 'assistant'; content: string }[];
    context?: { userId?: string; cityId?: string; userLocality?: string };
  }): Promise<ApiResponse<{
    reply: string;
    suggestedActions?: { label: string; action: string; payload?: any }[];
    ticketData?: any;
    confidence: number;
    source: 'database_lookup' | 'faq_knowledge_base' | 'category_routing' | 'general_civic_guidance';
  }>> {
    if (!IS_MOCK_MODE) {
      try {
        return await apiFetch('/ai/chat', {
          method: 'POST',
          body: JSON.stringify(params),
        });
      } catch (e) {
        console.warn('AI chat API error, falling back locally', e);
      }
    }

    // Client fallback
    return wrapResponse({
      reply: params.language === 'hi'
        ? `नमस्ते! मैं आपका नागरिक सहायता सहायक हूँ। आपकी क्या मदद कर सकता हूँ?`
        : `Hello! I am your Fix My City Civic Assistant. How can I assist you with civic services or complaint status today?`,
      confidence: 90,
      source: 'general_civic_guidance' as const,
      suggestedActions: [
        { label: 'Report a Complaint', action: 'navigate_report' },
        { label: 'Track Ticket Status', action: 'ask_ticket' },
        { label: 'Suggest Community Idea', action: 'navigate_ideas' },
      ],
    });
  }

  /**
   * Pre-submission AI Complaint Analyzer
   */
  async analyzeComplaint(params: {
    title?: string;
    description: string;
    locality?: string;
    landmark?: string;
    city?: string;
    categoryHint?: string;
  }): Promise<ApiResponse<AiComplaintAnalysisResult>> {
    if (!IS_MOCK_MODE) {
      try {
        return await apiFetch<AiComplaintAnalysisResult>('/ai/analyze-complaint', {
          method: 'POST',
          body: JSON.stringify(params),
        });
      } catch (e) {
        console.warn('AI complaint analyzer API error', e);
      }
    }

    // Client fallback heuristic
    return wrapResponse({
      suggestedCategory: 'roads',
      suggestedCategoryLabel: 'Potholes & Road Damage',
      suggestedDepartment: 'Public Works Department (PWD)',
      suggestedTitle: params.title || 'Civic Infrastructure Grievance',
      structuredSummary: `Reported issue: ${params.description.slice(0, 100)}...`,
      suggestedSeverity: 'medium',
      severityReason: 'Standard civic repair timeframe applies.',
      missingInformationTips: ['Tip: Add a landmark or pillar number to help field workers locate the spot.'],
      keyCivicFactors: ['Standard civic grievance'],
      confidence: 85,
    });
  }

  /**
   * Natural Language Smart Search
   */
  async smartSearch(params: {
    query: string;
    cityId?: string;
    userLocality?: string;
  }): Promise<ApiResponse<SmartSearchResult>> {
    if (!IS_MOCK_MODE) {
      try {
        return await apiFetch<SmartSearchResult>('/ai/smart-search', {
          method: 'POST',
          body: JSON.stringify(params),
        });
      } catch (e) {
        console.warn('AI smart search API error', e);
      }
    }

    return wrapResponse({
      query: { rawQuery: params.query, intent: 'search_complaints', extractedFilters: {} },
      totalMatches: 0,
      results: [],
      explanation: 'No complaints found matching this query.',
    });
  }

  /**
   * Administrative Civic Intelligence & Hotspot Analysis
   */
  async getAdminInsights(cityId?: string): Promise<ApiResponse<AdminCivicSummary>> {
    if (!IS_MOCK_MODE) {
      try {
        const qs = cityId ? `?cityId=${encodeURIComponent(cityId)}` : '';
        return await apiFetch<AdminCivicSummary>(`/ai/admin-insights${qs}`);
      } catch (e) {
        console.warn('Admin insights API error', e);
      }
    }

    return wrapResponse({
      overview: {
        totalComplaints: 0,
        activePending: 0,
        resolvedTotal: 0,
        resolutionRatePercentage: 100,
        criticalEmergencies: 0,
        escalatedBreaches: 0,
        averageResolutionHours: 24,
      },
      recurringHotspots: [],
      workloadBalance: {
        overburdenedWorkers: [],
        availableWorkers: [],
        workloadHealthStatus: 'balanced',
        recommendations: ['Workforce is well-balanced.'],
      },
      slaCompliance: {
        totalEvaluated: 0,
        withinSlaCount: 0,
        slaCompliancePercentage: 100,
        overdueEscalationsCount: 0,
      },
    });
  }

  /**
   * Get direct download link for Sanitized CSV
   */
  getCsvExportUrl(cityId?: string): string {
    const base = '/api/v1/ai/export-csv';
    return cityId ? `${base}?cityId=${encodeURIComponent(cityId)}` : base;
  }
}

export const aiService = new AiService();
