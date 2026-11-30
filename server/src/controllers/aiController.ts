import { Request, Response } from 'express';
import { AiChatbotService } from '../services/aiChatbotService';
import { AiComplaintAnalysisService } from '../services/aiComplaintAnalysisService';
import { AiSearchService } from '../services/aiSearchService';
import { AiAdminAssistantService } from '../services/aiAdminAssistantService';
import { sendSuccess, sendError } from '../utils/response';

export class AiController {
  /**
   * Conversational AI Citizen Assistant (Hindi & English)
   * POST /api/v1/ai/chat
   */
  static async chat(req: Request, res: Response) {
    try {
      const { message, language, conversationHistory, context } = req.body;

      if (!message || typeof message !== 'string' || message.trim().length === 0) {
        return sendError(res, 'A valid non-empty message is required', 400);
      }

      const userId = (req.user as any)?.id || context?.userId;
      const cityId = context?.cityId || 'kanpur';
      const userLocality = context?.userLocality;

      const response = await AiChatbotService.processMessage({
        message: message.trim(),
        language: language === 'hi' ? 'hi' : 'en',
        conversationHistory: Array.isArray(conversationHistory) ? conversationHistory : [],
        userContext: {
          userId,
          cityId,
          userLocality,
        },
      });

      return sendSuccess(res, response, 'AI response generated successfully');
    } catch (err: any) {
      console.error('AI chat endpoint error:', err);
      return sendError(res, err.message || 'Internal AI service error', 500);
    }
  }

  /**
   * Pre-submission AI Complaint Analyzer
   * POST /api/v1/ai/analyze-complaint
   */
  static async analyzeComplaint(req: Request, res: Response) {
    try {
      const { title, description, locality, landmark, city, categoryHint } = req.body;

      if (!description || typeof description !== 'string' || description.trim().length < 5) {
        return sendError(res, 'Please provide a descriptive complaint text (at least 5 characters)', 400);
      }

      const result = AiComplaintAnalysisService.analyze({
        title,
        description: description.trim(),
        locality,
        landmark,
        city,
        categoryHint,
      });

      return sendSuccess(res, result, 'Complaint analyzed successfully');
    } catch (err: any) {
      console.error('AI complaint analysis error:', err);
      return sendError(res, err.message || 'Failed to analyze complaint', 500);
    }
  }

  /**
   * Natural Language Smart Search
   * POST /api/v1/ai/smart-search
   */
  static async smartSearch(req: Request, res: Response) {
    try {
      const { query, cityId, userLocality } = req.body;

      if (!query || typeof query !== 'string' || query.trim().length === 0) {
        return sendError(res, 'A search query string is required', 400);
      }

      const userId = (req.user as any)?.id;
      const searchResult = await AiSearchService.search(query.trim(), {
        userId,
        cityId,
        userLocality,
      });

      return sendSuccess(res, searchResult, 'Smart search executed');
    } catch (err: any) {
      console.error('AI smart search error:', err);
      return sendError(res, err.message || 'Failed to execute smart search', 500);
    }
  }

  /**
   * Administrative Civic Intelligence & Hotspot Analysis
   * GET /api/v1/ai/admin-insights
   */
  static async getAdminInsights(req: Request, res: Response) {
    try {
      const cityId = (req.query.cityId as string) || undefined;
      const insights = await AiAdminAssistantService.getExecutiveSummary(cityId);
      return sendSuccess(res, insights, 'Admin civic intelligence metrics retrieved');
    } catch (err: any) {
      console.error('AI admin insights error:', err);
      return sendError(res, err.message || 'Failed to fetch admin civic intelligence', 500);
    }
  }

  /**
   * One-Click Sanitized Civic CSV Export (No Citizen PII)
   * GET /api/v1/ai/export-csv
   */
  static async exportCsv(req: Request, res: Response) {
    try {
      const cityId = (req.query.cityId as string) || undefined;
      const csv = await AiAdminAssistantService.generateSanitizedCsv(cityId);

      const timestamp = new Date().toISOString().split('T')[0];
      const filename = `civic_records_${cityId || 'national'}_${timestamp}.csv`;

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      return res.status(200).send(csv);
    } catch (err: any) {
      console.error('AI CSV export error:', err);
      return sendError(res, err.message || 'Failed to export CSV', 500);
    }
  }
}
