import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { app } from '../src/app';
import { prisma } from '../src/config/prisma';
import { AiVerificationService } from '../src/services/aiVerificationService';
import { ChallengeService } from '../src/services/challengeService';

describe('Live Camera Evidence Verification System Test Suite', () => {
  let citizenToken = '';
  let officerToken = '';
  let workerToken = '';

  const citizenId = 'test-verif-citizen';
  const officerId = 'test-verif-officer';
  const workerId = 'test-verif-worker';
  const problemId = 'test-verif-problem-001';

  before(async () => {
    const passwordHash = await bcrypt.hash('password123', 10);

    // Create test citizen
    await prisma.user.upsert({
      where: { id: citizenId },
      update: {},
      create: {
        id: citizenId,
        name: 'Anita Verma',
        email: 'anita.verif@suite.local',
        phone: '+919988112233',
        passwordHash,
        role: 'citizen',
        roleLabel: 'Verified Citizen',
        verificationStatus: 'verified',
        state: 'Karnataka',
        district: 'Bengaluru Urban',
        cityId: 'bengaluru',
        locality: 'Indiranagar',
        ward: '82',
      },
    });

    // Create test officer
    await prisma.user.upsert({
      where: { id: officerId },
      update: {},
      create: {
        id: officerId,
        name: 'Officer Rajesh Kumar',
        email: 'rajesh.verif@suite.local',
        phone: '+919988112244',
        passwordHash,
        role: 'officer',
        roleLabel: 'Civic Officer',
        verificationStatus: 'verified',
        state: 'Karnataka',
        district: 'Bengaluru Urban',
        cityId: 'bengaluru',
        locality: 'Indiranagar',
        ward: '82',
      },
    });

    // Create test worker
    await prisma.user.upsert({
      where: { id: workerId },
      update: {},
      create: {
        id: workerId,
        name: 'Suresh Field Tech',
        email: 'suresh.verif@suite.local',
        phone: '+919988112255',
        passwordHash,
        role: 'worker_pothole_crew',
        roleLabel: 'Pothole Repair Squad',
        verificationStatus: 'verified',
        state: 'Karnataka',
        district: 'Bengaluru Urban',
        cityId: 'bengaluru',
        locality: 'Indiranagar',
        ward: '82',
      },
    });

    await prisma.workerProfile.upsert({
      where: { userId: workerId },
      update: {},
      create: {
        userId: workerId,
        trade: 'Roads & Asphalt Paving',
        employeeId: 'BBMP-TECH-9821',
        isAvailable: true,
      },
    });

    // Create test problem report
    await prisma.problem.upsert({
      where: { id: problemId },
      update: {},
      create: {
        id: problemId,
        ticketNumber: 'BLR-VERIF-9901',
        title: 'Deep Hazardous Pothole Near 100ft Road',
        description: 'Large crater in road causing accidents. Urgent asphalt patching needed.',
        category: 'roads',
        severity: 'high',
        status: 'in_progress',
        lat: 12.9716,
        lng: 77.5946,
        address: '100ft Road, Indiranagar',
        locality: 'Indiranagar',
        ward: '82',
        cityId: 'bengaluru',
        reporterId: citizenId,
        reporterNameMasked: 'A**** V****',
        assignedWorkerId: workerId,
      },
    });

    // Authenticate test users to acquire JWT tokens
    const citRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ emailOrPhone: 'anita.verif@suite.local', password: 'password123' });
    citizenToken = citRes.body.data.token;

    const offRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ emailOrPhone: 'rajesh.verif@suite.local', password: 'password123' });
    officerToken = offRes.body.data.token;

    const wrkRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ emailOrPhone: 'suresh.verif@suite.local', password: 'password123' });
    workerToken = wrkRes.body.data.token;
  });

  after(async () => {
    // Cleanup transient test data
    await prisma.liveEvidenceChallenge.deleteMany({ where: { problemId } });
    await prisma.resolutionProof.deleteMany({ where: { problemId } });
    await prisma.problemStatusHistory.deleteMany({ where: { problemId } });
    await prisma.problemMedia.deleteMany({ where: { problemId } });
    await prisma.problem.deleteMany({ where: { id: problemId } });
    await prisma.workerProfile.deleteMany({ where: { userId: workerId } });
    await prisma.user.deleteMany({ where: { id: { in: [citizenId, officerId, workerId] } } });
  });

  // =========================================================================
  // 1. AI Verification Service & Cryptographic Integrity Tests
  // =========================================================================
  describe('AiVerificationService Unit Verification', () => {
    it('computes correct cryptographic SHA-256 hash for buffer', () => {
      const buffer = Buffer.from('FixMyCity-Civic-Evidence-Integrity-Seal-2026');
      const hash = AiVerificationService.computeHash(buffer);
      assert.strictEqual(typeof hash, 'string');
      assert.strictEqual(hash.length, 64);
    });

    it('accurately calculates Haversine distance in meters between coordinates', () => {
      // Coordinates approx 111 meters apart in Bengaluru
      const dist = AiVerificationService.calculateDistanceMeters(12.9716, 77.5946, 12.9726, 77.5946);
      assert.ok(dist >= 100 && dist <= 125, `Expected distance ~111m, got ${dist}`);
    });

    it('detects synthetic AI generator software markers in header', () => {
      const syntheticBuffer = Buffer.from('HeaderJFIF...Software: Stable Diffusion v1.5 with prompt: realistic road repair');
      const scan = AiVerificationService.scanAiSignatures(syntheticBuffer);
      assert.strictEqual(scan.found, true);
      assert.ok(scan.signatures.some((s) => s.includes('Stable Diffusion')));
    });

    it('passes clean camera buffer with no synthetic markers', () => {
      const cleanBuffer = Buffer.from('ExifII*...Make: Samsung Model: SM-S918B DateTime: 2026:11:30');
      const scan = AiVerificationService.scanAiSignatures(cleanBuffer);
      assert.strictEqual(scan.found, false);
    });

    it('identifies identical before and after images as zero repair / suspicious', async () => {
      const testFile = path.join(__dirname, 'test_sample.jpg');
      fs.writeFileSync(testFile, 'Test-Image-Payload-For-Resolution-Analysis');

      try {
        const assessment = await AiVerificationService.analyzeEvidence({
          filePath: testFile,
          isLiveCapture: true,
          capturedAt: new Date().toISOString(),
          capturedLat: 12.9716,
          capturedLng: 77.5946,
          expectedLat: 12.9716,
          expectedLng: 77.5946,
          beforeFilePath: testFile, // exact same file
        });

        assert.strictEqual(assessment.isSuspicious, true);
        assert.ok(assessment.fraudRiskScore >= 50);
        assert.ok(assessment.riskFactors.some((r) => r.includes('identical')));
      } finally {
        if (fs.existsSync(testFile)) fs.unlinkSync(testFile);
      }
    });
  });

  // =========================================================================
  // 2. Random Challenge Service Tests
  // =========================================================================
  describe('ChallengeService Unit Verification', () => {
    it('creates random live verification challenge expiring in 15 minutes', async () => {
      const challenge = await ChallengeService.createChallenge(problemId, workerId, 'after');
      assert.ok(challenge.id);
      assert.ok(challenge.challengeCode.startsWith('FMC-'));
      assert.ok(challenge.challengePrompt.includes(challenge.challengeCode));
      assert.strictEqual(challenge.isCompleted, false);

      const diffMinutes = (challenge.expiresAt.getTime() - Date.now()) / (60 * 1000);
      assert.ok(diffMinutes >= 14 && diffMinutes <= 16);
    });

    it('validates active challenge code correctly', async () => {
      const challenge = await ChallengeService.createChallenge(problemId, workerId, 'after');
      const valResult = await ChallengeService.validateChallenge(problemId, challenge.challengeCode);
      assert.strictEqual(valResult.valid, true);
      assert.strictEqual(valResult.challenge?.isCompleted, true);
    });

    it('rejects incorrect challenge code', async () => {
      const valResult = await ChallengeService.validateChallenge(problemId, 'FMC-0000');
      assert.strictEqual(valResult.valid, false);
    });
  });

  // =========================================================================
  // 3. Live Camera Upload API & Workflow Tests
  // =========================================================================
  describe('Live Camera & Resolution Verification API Endpoints', () => {
    it('POST /api/v1/media/upload-live: processes live camera capture with SHA-256 seal', async () => {
      const res = await request(app)
        .post('/api/v1/media/upload-live')
        .attach('file', Buffer.from('Live-Camera-Citizen-Evidence-Binary-Data'), 'live_capture.jpg')
        .field('isLiveCapture', 'true')
        .field('capturedAt', new Date().toISOString())
        .field('capturedLat', '12.9716')
        .field('capturedLng', '77.5946')
        .field('expectedLat', '12.9716')
        .field('expectedLng', '77.5946');

      assert.strictEqual(res.status, 201);
      assert.strictEqual(res.body.success, true);
      assert.strictEqual(res.body.data.isLiveCapture, true);
      assert.ok(res.body.data.sha256Hash);
      assert.strictEqual(res.body.data.verificationStatus, 'verified');
      assert.ok(res.body.data.aiAssessment);
    });

    it('GET /api/v1/worker/tasks/:id/challenge: generates challenge for worker', async () => {
      const res = await request(app)
        .get(`/api/v1/worker/tasks/${problemId}/challenge?stage=after`)
        .set('Authorization', `Bearer ${workerToken}`);

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.ok(res.body.data.challengeCode);
      assert.ok(res.body.data.challengePrompt);
    });

    it('POST /api/v1/worker/tasks/:id/before-evidence: records live before proof', async () => {
      const res = await request(app)
        .post(`/api/v1/worker/tasks/${problemId}/before-evidence`)
        .set('Authorization', `Bearer ${workerToken}`)
        .send({
          beforeImages: ['/uploads/before_repair_live.jpg'],
          beforeProofType: 'live_camera',
          beforeLat: 12.9716,
          beforeLng: 77.5946,
          beforeCapturedAt: new Date().toISOString(),
          beforeSha256: '9842f1a9b8c7...mock_sha',
          notes: 'Pre-repair inspection conducted on site.',
        });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.strictEqual(res.body.data.beforeProofType, 'live_camera');
    });

    it('POST /api/v1/worker/tasks/:id/proof: uploads resolution proof with AI audit & challenge', async () => {
      const challenge = await ChallengeService.createChallenge(problemId, workerId, 'after');

      const res = await request(app)
        .post(`/api/v1/worker/tasks/${problemId}/proof`)
        .set('Authorization', `Bearer ${workerToken}`)
        .send({
          beforeImages: ['/uploads/before_repair_live.jpg'],
          afterImages: ['/uploads/after_repair_completed.jpg'],
          workerNotes: 'Pothole asphalted and compacted adhering to IRC specifications.',
          materialsUsed: '150kg Cold asphalt mix, compaction tamper',
          challengeCode: challenge.challengeCode,
          isLiveCapture: true,
          afterCapturedAt: new Date().toISOString(),
          afterLat: 12.9716,
          afterLng: 77.5946,
        });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.ok(res.body.data.proof);
      assert.ok(res.body.data.assessment);
      assert.strictEqual(res.body.data.proof.challengePassed, true);
    });

    it('GET /api/v1/problems/:id: returns rich resolution proof and media verification data', async () => {
      const res = await request(app)
        .get(`/api/v1/problems/${problemId}`)
        .set('Authorization', `Bearer ${citizenToken}`);

      assert.strictEqual(res.status, 200);
      assert.ok(res.body.data.resolutionProof);
      assert.strictEqual(res.body.data.resolutionProof.beforeProofType, 'live_camera');
      assert.strictEqual(res.body.data.resolutionProof.afterProofType, 'live_camera');
      assert.ok(res.body.data.resolutionProof.challengePrompt);
    });

    it('POST /api/v1/problems/:id/dispute: citizen disputes resolution ("Still Not Resolved")', async () => {
      const res = await request(app)
        .post(`/api/v1/problems/${problemId}/dispute`)
        .set('Authorization', `Bearer ${citizenToken}`)
        .send({
          reason: 'The asphalt patch was poorly compacted and is breaking apart again.',
        });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.data.status, 'reopened');
      assert.strictEqual(res.body.data.reopenedCount, 1);
      assert.ok(res.body.data.reopenReason.includes('poorly compacted'));
    });

    it('GET /api/v1/officer/reviews: returns manual review queue for municipal officers', async () => {
      const res = await request(app)
        .get('/api/v1/officer/reviews')
        .set('Authorization', `Bearer ${officerToken}`);

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.ok(Array.isArray(res.body.data));
    });

    it('POST /api/v1/officer/reviews/:id/decision: officer approves resolution proof', async () => {
      const res = await request(app)
        .post(`/api/v1/officer/reviews/${problemId}/decision`)
        .set('Authorization', `Bearer ${officerToken}`)
        .send({
          decision: 'approve',
          remarks: 'Inspected on site by AEE. Pavement surface confirmed level and safe for traffic.',
        });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.data.verificationStatus, 'verified');
    });
  });
});
