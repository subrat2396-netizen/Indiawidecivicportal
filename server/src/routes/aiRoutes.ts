import { Router } from 'express';
import { AiController } from '../controllers/aiController';
import { optionalAuth, authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

// Citizen Assistant Chatbot (Hindi & English, DB ticket lookup)
router.post('/chat', optionalAuth, AiController.chat);

// AI Complaint Analyzer (Category, Title, Summary, Department, Missing Info Tips, Severity)
router.post('/analyze-complaint', optionalAuth, AiController.analyzeComplaint);

// Natural Language Smart Search
router.post('/smart-search', optionalAuth, AiController.smartSearch);

// Administrative Civic Intelligence (Executive summary, hotspots, workload balancing)
router.get('/admin-insights', optionalAuth, AiController.getAdminInsights);

// One-Click Sanitized Civic CSV Export (No Citizen PII)
router.get('/export-csv', optionalAuth, AiController.exportCsv);

export default router;
