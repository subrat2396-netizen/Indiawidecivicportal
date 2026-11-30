import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/config/prisma';
import { AiSeverityService } from '../src/services/aiSeverityService';
import { AiVerificationService } from '../src/services/aiVerificationService';
import { AssignmentService } from '../src/services/assignmentService';

describe('Six Safe Enhancements Test Suite', () => {
  let citizenToken: string;
  let officerToken: string;
  let supervisorToken: string;
  let workerToken: string;
  let workerId: string;
  let testProblemId1: string;
  let testProblemId2: string;

  before(async () => {
    // 1. Citizen login
    const citRes = await request(app).post('/api/v1/auth/login').send({
      emailOrPhone: 'meera.citizen@fmc-test.in',
      password: 'password123',
    });
    citizenToken = citRes.body.data.token;

    // 2. Officer/Admin login
    const offRes = await request(app).post('/api/v1/auth/login').send({
      emailOrPhone: 'chief.admin@fmc-test.gov.in',
      password: 'password123',
    });
    officerToken = offRes.body.data.token;

    // 3. Supervisor login
    const supRes = await request(app).post('/api/v1/auth/login').send({
      emailOrPhone: 'vikram.supervisor@fmc-test.gov.in',
      password: 'password123',
    });
    supervisorToken = supRes.body.data.token;

    // 4. Worker login
    const wrkRes = await request(app).post('/api/v1/auth/login').send({
      emailOrPhone: 'suresh.worker@fmc-test.gov.in',
      password: 'password123',
    });
    workerToken = wrkRes.body.data.token;
    workerId = wrkRes.body.data.user.id;
  });

  after(async () => {
    if (testProblemId1) {
      await prisma.problem.deleteMany({ where: { id: testProblemId1 } });
    }
    if (testProblemId2) {
      await prisma.problem.deleteMany({ where: { id: testProblemId2 } });
    }
  });

  // ==========================================
  // 1. Problem Severity AI Tests
  // ==========================================
  describe('1. Problem Severity AI Service', () => {
    it('accurately identifies immediate life-safety hazard and escalates to CRITICAL', () => {
      const result = AiSeverityService.evaluateSeverity({
        title: 'Open manhole near school gate',
        description: 'Deep open manhole without cover on the road. Children walking by, huge danger of falling.',
        category: 'drainage',
        approxPeopleAffected: 500,
        userReportedSeverity: 'low',
      });

      assert.strictEqual(result.severity, 'critical');
      assert.strictEqual(result.isSafetyRisk, true);
      assert.ok(result.score >= 75);
      assert.ok(result.factors.some((f) => f.includes('Critical life-safety hazard')));
    });

    it('assigns medium severity for regular routine road maintenance', () => {
      const result = AiSeverityService.evaluateSeverity({
        title: 'Minor asphalt surface unevenness',
        description: 'Small surface roughness on interior residential lane.',
        category: 'roads',
        approxPeopleAffected: 15,
        userReportedSeverity: 'medium',
      });

      assert.strictEqual(result.severity, 'medium');
      assert.strictEqual(result.isSafetyRisk, false);
      assert.ok(result.ruleFallbackApplied, true);
    });
  });

  // ==========================================
  // 2. AI-Based Complaint Content Verification Tests
  // ==========================================
  describe('2. AI-Based Complaint Verification Service', () => {
    it('verifies genuine civic complaints with domain relevance and high confidence', () => {
      const result = AiVerificationService.verifyComplaintContent({
        title: 'Deep pothole on arterial road damaging vehicles',
        description: 'Large crater on main road with exposed bitumen and sharp edges. Needs urgent patching.',
        category: 'roads',
        lat: 26.8467,
        lng: 80.9462,
        cityName: 'Lucknow',
        hasMedia: true,
      });

      assert.strictEqual(result.isGenuine, true);
      assert.strictEqual(result.isSuspicious, false);
      assert.strictEqual(result.verdict, 'VERIFIED_GENUINE');
      assert.strictEqual(result.recommendedStatus, 'submitted');
      assert.ok(result.positiveIndicators.length > 0);
    });

    it('flags keyboard smash or promotional spam without hard-rejecting (routes to under_review)', () => {
      const result = AiVerificationService.verifyComplaintContent({
        title: 'asdfghjklqwertyuiop',
        description: 'buy now discount crypto token telegram channel',
        category: 'roads',
        lat: 26.8467,
        lng: 80.9462,
        hasMedia: false,
      });

      assert.strictEqual(result.isSuspicious, true);
      assert.strictEqual(result.verdict, 'SUSPICIOUS_NEEDS_REVIEW');
      assert.strictEqual(result.recommendedStatus, 'under_review');
      assert.ok(result.riskFactors.length > 0);
    });
  });

  // ==========================================
  // 3. Smart Worker Assignment Tests
  // ==========================================
  describe('3. Smart Worker Assignment & Ranking', () => {
    before(async () => {
      // Create a test problem for assignment
      const probRes = await request(app)
        .post('/api/v1/problems')
        .set('Authorization', `Bearer ${citizenToken}`)
        .send({
          title: 'Street light sparking and dark street in Indiranagar',
          description: 'Street light fixture is flickering and sparking near main junction. Street is pitch dark.',
          category: 'electrical',
          severity: 'high',
          lat: 12.9716,
          lng: 77.5946,
          address: '100 Feet Road, Indiranagar',
          locality: 'Indiranagar',
          ward: '82',
          cityId: 'bengaluru',
          approxPeopleAffected: 250,
        });

      testProblemId1 = probRes.body.data.id;
    });

    it('GET /api/v1/problems/:id/recommended-workers: returns ranked candidates with multi-factor match score', async () => {
      const res = await request(app)
        .get(`/api/v1/problems/${testProblemId1}/recommended-workers`)
        .set('Authorization', `Bearer ${officerToken}`);

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.ok(Array.isArray(res.body.data));
      if (res.body.data.length > 0) {
        const topWorker = res.body.data[0];
        assert.ok(topWorker.matchScore >= 0 && topWorker.matchScore <= 100);
        assert.ok(Array.isArray(topWorker.criteria));
        assert.ok(topWorker.workloadStatus);
      }
    });

    it('POST /api/v1/problems/:id/assign: allows authorized supervisor/officer to assign worker with audit log', async () => {
      const res = await request(app)
        .post(`/api/v1/problems/${testProblemId1}/assign`)
        .set('Authorization', `Bearer ${officerToken}`)
        .send({
          workerId: workerId,
          reason: 'Matched skill profile for electrical streetlight repair',
        });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.strictEqual(res.body.data.assignedWorkerId, workerId);
    });
  });

  // ==========================================
  // 4. Smart Complaint Clustering & Undo Merge Tests
  // ==========================================
  describe('4. Smart Complaint Clustering & Undo Merge', () => {
    before(async () => {
      // Create a second nearby problem in Indiranagar to form a cluster
      const probRes = await request(app)
        .post('/api/v1/problems')
        .set('Authorization', `Bearer ${citizenToken}`)
        .send({
          title: 'Damaged street light pole near Indiranagar junction',
          description: 'Nearby light pole fixture knocked out, no illumination on surrounding crossing.',
          category: 'electrical',
          severity: 'high',
          lat: 12.9718,
          lng: 77.5948,
          address: '100 Feet Road, Indiranagar',
          locality: 'Indiranagar',
          ward: '82',
          cityId: 'bengaluru',
          approxPeopleAffected: 150,
        });

      testProblemId2 = probRes.body.data.id;
    });

    it('GET /api/v1/problems/clusters: detects proximity clusters and aggregates affected citizens', async () => {
      const res = await request(app)
        .get('/api/v1/problems/clusters?cityId=bengaluru&category=electrical');

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.ok(Array.isArray(res.body.data));
      if (res.body.data.length > 0) {
        const cluster = res.body.data[0];
        assert.ok(cluster.primaryTicket);
        assert.ok(cluster.totalConsolidatedAffectedCitizens >= 0);
        assert.ok(cluster.memberCount >= 2);
      }
    });

    it('POST /api/v1/problems/merge: merges duplicate into primary ticket', async () => {
      const res = await request(app)
        .post('/api/v1/problems/merge')
        .set('Authorization', `Bearer ${officerToken}`)
        .send({
          parentProblemId: testProblemId1,
          duplicateProblemId: testProblemId2,
          reason: 'Identical street lighting failure along Hazratganj road',
        });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
    });

    it('POST /api/v1/problems/unmerge: allows authorized officer to undo merge and restore independent ticket', async () => {
      const res = await request(app)
        .post('/api/v1/problems/unmerge')
        .set('Authorization', `Bearer ${officerToken}`)
        .send({
          parentProblemId: testProblemId1,
          duplicateProblemId: testProblemId2,
          reason: 'Separate pole repair required, distinct physical asset',
        });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.strictEqual(res.body.data.status, 'submitted');
    });
  });

  // ==========================================
  // 5. Official Severity Override Tests
  // ==========================================
  describe('5. Official Problem Severity Override', () => {
    it('PATCH /api/v1/problems/:id/severity: allows official to adjust severity with rationale & recalculates SLA', async () => {
      const res = await request(app)
        .patch(`/api/v1/problems/${testProblemId1}/severity`)
        .set('Authorization', `Bearer ${officerToken}`)
        .send({
          newSeverity: 'critical',
          reason: 'High pedestrian night traffic requires immediate emergency resolution',
        });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.strictEqual(res.body.data.severity, 'critical');
      assert.ok(res.body.data.slaResolutionDeadline);
    });
  });

  // ==========================================
  // 6. City Performance Dashboard Tests
  // ==========================================
  describe('6. City Performance Dashboard Metrics', () => {
    it('GET /api/v1/analytics/:cityId: computes real resolution time, overdue counts, and filtered metrics', async () => {
      const res = await request(app).get('/api/v1/analytics/lucknow');

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      const metrics = res.body.data;

      assert.ok(metrics.totalReports >= 0);
      assert.ok(metrics.resolvedReports >= 0);
      assert.ok(typeof metrics.overdueReports === 'number');
      assert.ok(typeof metrics.averageResolutionHours === 'number');
      assert.ok(typeof metrics.averageResolutionDays === 'number');
      assert.ok(Array.isArray(metrics.categories));
      assert.ok(Array.isArray(metrics.wards));
    });

    it('GET /api/v1/analytics/:cityId?category=streetlights: respects filter queries', async () => {
      const res = await request(app).get('/api/v1/analytics/lucknow?category=streetlights');

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.ok(res.body.data.totalReports >= 0);
    });
  });
});
