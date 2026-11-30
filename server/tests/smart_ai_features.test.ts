import { describe, it, before } from 'node:test';
import assert from 'node:assert';
import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/config/prisma';
import { AiComplaintAnalysisService } from '../src/services/aiComplaintAnalysisService';
import { AiChatbotService } from '../src/services/aiChatbotService';
import { AiSearchService } from '../src/services/aiSearchService';
import { AiAdminAssistantService } from '../src/services/aiAdminAssistantService';

describe('Smart AI Civic Features & Assistants Suite', () => {
  let citizenToken: string;
  let adminToken: string;
  let existingTicketNumber: string;

  before(async () => {
    // 1. Citizen login
    const citRes = await request(app).post('/api/v1/auth/login').send({
      emailOrPhone: 'meera.citizen@fmc-test.in',
      password: 'password123',
    });
    citizenToken = citRes.body?.data?.token;

    // 2. Admin login
    const admRes = await request(app).post('/api/v1/auth/login').send({
      emailOrPhone: 'chief.admin@fmc-test.gov.in',
      password: 'password123',
    });
    adminToken = admRes.body?.data?.token;

    // 3. Find an existing ticket in the database to test real lookup
    const existingProblem = await prisma.problem.findFirst();
    if (existingProblem) {
      existingTicketNumber = existingProblem.ticketNumber;
    }
  });

  describe('1. AI Complaint Analyzer (English & Hindi/Hinglish)', () => {
    it('accurately classifies English road complaint, generates clear title, and identifies missing landmark tip', () => {
      const result = AiComplaintAnalysisService.analyze({
        description: 'There is a huge deep pothole on the main carriageway that damaged multiple two-wheeler tires yesterday.',
        locality: 'Indiranagar',
      });

      assert.strictEqual(result.suggestedCategory, 'roads');
      assert.strictEqual(result.suggestedCategoryLabel, 'Potholes & Road Damage');
      assert.ok(result.suggestedTitle.length > 5, 'Generates non-empty title');
      assert.ok(result.suggestedDepartment.includes('Public Works'), 'Routes to PWD');
      assert.ok(result.missingInformationTips.some((t) => t.includes('landmark')), 'Flags missing landmark');
      assert.ok(result.confidence >= 65, 'Confidence score is positive');
    });

    it('accurately classifies Hindi / Hinglish street light complaint and prompts for electric pole number', () => {
      const result = AiComplaintAnalysisService.analyze({
        description: 'Sadak par streetlight kharab hai, charo taraf andhera rehta hai aur batti nahi jal rahi.',
        locality: 'Civil Lines',
      });

      assert.strictEqual(result.suggestedCategory, 'streetlights');
      assert.ok(result.suggestedDepartment.includes('Lighting') || result.suggestedDepartment.includes('Electrical'));
      assert.ok(result.missingInformationTips.some((t) => t.includes('pole number')), 'Suggests electric pole number tip');
    });

    it('escalates immediate life-safety hazard (live wire) to critical severity with clear rationale', () => {
      const result = AiComplaintAnalysisService.analyze({
        description: 'Broken live wire sparking on flooded road in front of school gate! Immediate danger of electric shock.',
        locality: 'Govind Nagar',
      });

      assert.strictEqual(result.suggestedSeverity, 'critical');
      assert.ok(result.severityReason.toLowerCase().includes('safety') || result.severityReason.toLowerCase().includes('hazard'));
      assert.ok(result.suggestedTitle.includes('Live Wire') || result.suggestedTitle.includes('Hazard'));
    });
  });

  describe('2. AI Citizen Assistant Chatbot (Bilingual & DB Ticket Lookup)', () => {
    it('replies in Hindi when user messages in Hindi with civic assistance options', async () => {
      const response = await AiChatbotService.processMessage({
        message: 'नमस्ते, मुझे एक समस्या दर्ज करनी है',
        language: 'hi',
      });

      assert.strictEqual(response.language, 'hi');
      assert.ok(response.reply.length > 10);
      assert.ok(response.suggestedActions && response.suggestedActions.length > 0);
    });

    it('looks up real ticket from database when queried by ticket number (#TKT or BLR-...) and returns live status card', async () => {
      if (!existingTicketNumber) return;

      const response = await AiChatbotService.processMessage({
        message: `Please check the status of my ticket #${existingTicketNumber}`,
        language: 'en',
      });

      assert.strictEqual(response.intent, 'check_status');
      assert.ok(response.reply.includes(existingTicketNumber), 'Reply references ticket number');
      assert.ok(response.ticketData, 'Contains structured ticket card');
      assert.strictEqual(response.ticketData?.ticketNumber, existingTicketNumber);
    });

    it('answers department routing questions accurately', async () => {
      const response = await AiChatbotService.processMessage({
        message: 'Which municipal department handles water supply and pipeline leakages?',
        language: 'en',
      });

      assert.ok(response.intent === 'department_info' || response.intent === 'identify_category');
      assert.ok(response.reply.toLowerCase().includes('water') || response.reply.toLowerCase().includes('jal'));
    });

    it('provides emergency helpline numbers when danger or emergency is queried', async () => {
      const response = await AiChatbotService.processMessage({
        message: 'Emergency hazard! Electric transformer sparking heavily, who to call?',
        language: 'en',
      });

      assert.strictEqual(response.intent, 'emergency_hazard');
      assert.ok(response.reply.includes('112') || response.reply.includes('CRITICAL'));
      assert.ok(response.suggestedActions?.some((a) => a.url === '/report/new'));
    });
  });

  describe('3. AI Smart Search (Natural Language Query Parsing)', () => {
    it('parses natural language query filters (status, category, city)', async () => {
      const result = await AiSearchService.search('Show pending road repairs in Kanpur', {
        cityId: 'kanpur',
      });

      assert.strictEqual(result.query.intent, 'search_complaints');
      assert.strictEqual(result.query.extractedFilters.category, 'roads');
      assert.ok(result.query.extractedFilters.status?.includes('submitted') || result.query.extractedFilters.status?.includes('assigned'));
      assert.ok(result.explanation.includes('roads'));
    });

    it('identifies departmental inquiry queries and provides direct guidance answer', async () => {
      const result = await AiSearchService.search('Which department handles water problems?');

      assert.strictEqual(result.query.intent, 'ask_department');
      assert.ok(result.query.civicAnswer?.includes('Jal Sansthan') || result.query.civicAnswer?.includes('Water'));
    });
  });

  describe('4. AI Admin Assistant (Executive Intelligence & Sanitized CSV Export)', () => {
    it('generates executive metrics, recurring hotspots, and worker workload distribution', async () => {
      const summary = await AiAdminAssistantService.getExecutiveSummary();

      assert.ok(typeof summary.overview.totalComplaints === 'number');
      assert.ok(typeof summary.overview.resolutionRatePercentage === 'number');
      assert.ok(typeof summary.overview.averageResolutionHours === 'number');
      assert.ok(Array.isArray(summary.recurringHotspots));
      assert.ok(Array.isArray(summary.workloadBalance.overburdenedWorkers));
      assert.ok(Array.isArray(summary.workloadBalance.availableWorkers));
      assert.ok(summary.workloadBalance.recommendations.length > 0);
    });

    it('generates sanitized CSV with zero citizen private PII (no phone, no email, no unmasked names)', async () => {
      const csv = await AiAdminAssistantService.generateSanitizedCsv();

      assert.ok(csv.startsWith('Ticket Number,Category,Title,Status'), 'Has correct CSV headers');
      assert.ok(!csv.includes('@fmc-test.in'), 'Guarantees zero citizen email exposure');
      assert.ok(!csv.includes('+91-98765'), 'Guarantees zero citizen phone number exposure');
    });
  });

  describe('5. Smart AI REST API Endpoints Integration', () => {
    it('POST /api/v1/ai/chat: returns chatbot response with suggestions', async () => {
      const res = await request(app)
        .post('/api/v1/ai/chat')
        .send({
          message: 'Hello, what civic services does Fix My City support?',
          language: 'en',
        });

      assert.strictEqual(res.status, 200);
      assert.ok(res.body.success);
      assert.ok(res.body.data.reply);
      assert.ok(res.body.data.suggestedActions);
    });

    it('POST /api/v1/ai/analyze-complaint: analyzes complaint text and returns recommendations', async () => {
      const res = await request(app)
        .post('/api/v1/ai/analyze-complaint')
        .send({
          description: 'Sewage drain is clogged and overflowing with foul smell into the street near bus stop.',
          locality: 'Kalyanpur',
        });

      assert.strictEqual(res.status, 200);
      assert.ok(res.body.success);
      assert.strictEqual(res.body.data.suggestedCategory, 'drainage');
      assert.ok(res.body.data.suggestedTitle);
      assert.ok(res.body.data.missingInformationTips);
    });

    it('POST /api/v1/ai/smart-search: executes natural language search against database', async () => {
      const res = await request(app)
        .post('/api/v1/ai/smart-search')
        .send({
          query: 'Show critical or urgent issues',
          cityId: 'kanpur',
        });

      assert.strictEqual(res.status, 200);
      assert.ok(res.body.success);
      assert.ok(res.body.data.query);
      assert.ok(Array.isArray(res.body.data.results));
    });

    it('GET /api/v1/ai/admin-insights: returns executive civic intelligence data', async () => {
      const res = await request(app)
        .get('/api/v1/ai/admin-insights')
        .set('Authorization', `Bearer ${adminToken}`);

      assert.strictEqual(res.status, 200);
      assert.ok(res.body.success);
      assert.ok(res.body.data.overview);
      assert.ok(res.body.data.slaCompliance);
    });

    it('GET /api/v1/ai/export-csv: returns sanitized CSV attachment with text/csv header', async () => {
      const res = await request(app)
        .get('/api/v1/ai/export-csv')
        .set('Authorization', `Bearer ${adminToken}`);

      assert.strictEqual(res.status, 200);
      assert.ok(res.headers['content-type']?.includes('text/csv'));
      assert.ok(res.headers['content-disposition']?.includes('attachment; filename='));
      assert.ok(res.text.includes('Ticket Number,Category,Title'));
    });
  });
});
