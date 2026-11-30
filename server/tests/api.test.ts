import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { app } from '../src/app';
import { prisma } from '../src/config/prisma';

describe('Fix My City REST API Automated Test Suite', () => {
  let citizenToken = '';
  let officerToken = '';
  let workerToken = '';
  let testProblemId = 'test-prob-suite-001';

  const testCitizenId = 'test-suite-citizen';
  const testOfficerId = 'test-suite-officer';
  const testWorkerId = 'test-suite-worker';

  before(async () => {
    const passwordHash = await bcrypt.hash('password123', 10);

    // Create transient test citizen
    await prisma.user.upsert({
      where: { id: testCitizenId },
      update: {},
      create: {
        id: testCitizenId,
        name: 'Test Citizen User',
        email: 'test.citizen@suite.local',
        phone: '+919999900001',
        passwordHash,
        role: 'citizen',
        roleLabel: 'Verified Citizen',
        verificationStatus: 'verified',
        state: 'Karnataka',
        district: 'Bengaluru Urban',
        cityId: 'bengaluru',
        locality: 'Koramangala',
        ward: '151',
      },
    });

    // Create transient test municipal officer
    await prisma.user.upsert({
      where: { id: testOfficerId },
      update: {},
      create: {
        id: testOfficerId,
        name: 'Test Municipal Officer',
        email: 'test.officer@suite.local',
        phone: '+919999900002',
        passwordHash,
        role: 'officer',
        roleLabel: 'Assistant Executive Engineer',
        verificationStatus: 'verified',
        state: 'Karnataka',
        district: 'Bengaluru Urban',
        cityId: 'bengaluru',
        locality: 'Koramangala',
        ward: '151',
      },
    });

    // Create transient test electrician worker
    await prisma.user.upsert({
      where: { id: testWorkerId },
      update: {},
      create: {
        id: testWorkerId,
        name: 'Test Electrician Worker',
        email: 'test.worker@suite.local',
        phone: '+919999900003',
        passwordHash,
        role: 'worker_electrician',
        roleLabel: 'Certified Electrician',
        verificationStatus: 'verified',
        state: 'Karnataka',
        district: 'Bengaluru Urban',
        cityId: 'bengaluru',
        locality: 'Koramangala',
        ward: '151',
      },
    });

    // Create transient test problem for voting and duplicate tests
    await prisma.problem.upsert({
      where: { id: testProblemId },
      update: {},
      create: {
        id: testProblemId,
        ticketNumber: 'TEST-BLR-001',
        title: 'Deep pothole cavity on 80 feet road',
        description: 'Large crater posing severe hazard for two-wheelers and pedestrians near junction',
        category: 'roads',
        severity: 'high',
        status: 'reported',
        lat: 12.9355,
        lng: 77.6248,
        address: '80 Feet Road, 4th Block, Koramangala',
        locality: 'Koramangala',
        ward: '151',
        cityId: 'bengaluru',
        reporterId: testCitizenId,
        reporterNameMasked: 'Test C***',
        upvotesCount: 5,
      },
    });
  });

  after(async () => {
    // Teardown transient test fixtures to keep production database clean
    await prisma.problemVote.deleteMany({ where: { problemId: testProblemId } });
    await prisma.problem.deleteMany({ where: { id: testProblemId } });
    await prisma.user.deleteMany({
      where: {
        id: { in: [testCitizenId, testOfficerId, testWorkerId] },
      },
    });
  });

  it('1. System Health Check — Returns online status', async () => {
    const res = await request(app).get('/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.status, 'ONLINE');
  });

  it('2. Municipal Jurisdictions — Lists registered Indian cities with boundaries', async () => {
    const res = await request(app).get('/api/v1/cities');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(Array.isArray(res.body.data));
    assert.ok(res.body.data.length >= 900); // 970 Indian ULBs loaded

    const blr = res.body.data.find((c: any) => c.id === 'bengaluru');
    assert.ok(blr);
    assert.equal(blr.name, 'Bengaluru');
    assert.ok(blr.boundary.minLat < blr.boundary.maxLat);
  });

  it('3. Geographic Boundary Guard — Validates coordinates within municipal limit', async () => {
    // Valid location: Indiranagar, Bengaluru (12.9716, 77.5946)
    const validRes = await request(app)
      .post('/api/v1/cities/validate-location')
      .send({
        cityId: 'bengaluru',
        lat: 12.9716,
        lng: 77.5946,
      });
    assert.equal(validRes.status, 200);
    assert.equal(validRes.body.data.isValid, true);

    // Invalid location: Coordinates in Hubballi / outside Bengaluru
    const outsideRes = await request(app)
      .post('/api/v1/cities/validate-location')
      .send({
        cityId: 'bengaluru',
        lat: 15.3647,
        lng: 75.124,
      });
    assert.equal(outsideRes.status, 200);
    assert.equal(outsideRes.body.data.isValid, false);
    assert.ok(outsideRes.body.data.warningMessage.includes('outside'));
  });

  it('4. Authentication — Transient test citizen can sign in', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        emailOrPhone: 'test.citizen@suite.local',
        password: 'password123',
      });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.token);
    assert.equal(res.body.data.user.role, 'citizen');
    citizenToken = res.body.data.token;
  });

  it('5. Authentication — Transient test municipal officer can sign in', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        emailOrPhone: 'test.officer@suite.local',
        password: 'password123',
      });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.token);
    assert.equal(res.body.data.user.role, 'officer');
    officerToken = res.body.data.token;
  });

  it('6. Authentication — Transient test electrician worker can sign in', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        emailOrPhone: 'test.worker@suite.local',
        password: 'password123',
      });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.token);
    assert.equal(res.body.data.user.role, 'worker_electrician');
    workerToken = res.body.data.token;
  });

  it('7. Role-Based Access Control — Citizen cannot access Officer triage queue (403 Forbidden)', async () => {
    const res = await request(app)
      .get('/api/v1/officer/triage')
      .set('Authorization', `Bearer ${citizenToken}`);

    assert.equal(res.status, 403);
    assert.equal(res.body.success, false);
    assert.ok(res.body.message.includes('Access denied'));
  });

  it('8. Role-Based Access Control — Officer CAN access triage queue', async () => {
    const res = await request(app)
      .get('/api/v1/officer/triage')
      .set('Authorization', `Bearer ${officerToken}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(Array.isArray(res.body.data));
  });

  it('9. Duplicate Detection — Detects nearby candidate issues by proximity and keyword', async () => {
    const res = await request(app)
      .post('/api/v1/problems/check-duplicates')
      .send({
        category: 'roads',
        lat: 12.9355,
        lng: 77.6248,
        title: 'Deep pothole cavity',
        description: 'Road damage on 80 feet road',
        cityId: 'bengaluru',
      });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(Array.isArray(res.body.data));
    assert.ok(res.body.data.length > 0);
    assert.ok(res.body.data[0].similarityScore > 50);
  });

  it('10. Citizen Upvote Mechanics — Toggles vote uniquely without double-counting', async () => {
    // Upvote
    const voteRes = await request(app)
      .post(`/api/v1/problems/${testProblemId}/upvote`)
      .set('Authorization', `Bearer ${citizenToken}`);

    assert.equal(voteRes.status, 200);
    assert.equal(voteRes.body.success, true);
    assert.equal(typeof voteRes.body.data.hasUpvoted, 'boolean');

    // Toggle again (Un-upvote)
    const unvoteRes = await request(app)
      .post(`/api/v1/problems/${testProblemId}/upvote`)
      .set('Authorization', `Bearer ${citizenToken}`);

    assert.equal(unvoteRes.status, 200);
    assert.equal(unvoteRes.body.data.hasUpvoted, !voteRes.body.data.hasUpvoted);
  });

  it('11. Boundary Check on Problem Submission — Blocks submission if coordinates outside city', async () => {
    const res = await request(app)
      .post('/api/v1/problems')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({
        title: 'Out of boundary test report',
        description: 'Trying to report an issue outside municipal borders',
        category: 'roads',
        lat: 18.922, // Mumbai coordinates
        lng: 72.834,
        address: 'Gateway of India',
        locality: 'Colaba',
        ward: 'Ward A',
        cityId: 'bengaluru', // mismatch!
      });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.ok(res.body.message.includes('boundaries'));
  });

  it('12. India-Wide Coverage — Verifies all 36 States and Union Territories (28 States + 8 UTs)', async () => {
    const res = await request(app).get('/api/v1/cities/states');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.length, 36);

    const states = res.body.data.filter((s: any) => s.type === 'State');
    const uts = res.body.data.filter((s: any) => s.type === 'Union Territory');
    assert.equal(states.length, 28);
    assert.equal(uts.length, 8);
  });

  it('13. Uttar Pradesh Districts Coverage — Verifies all 75 UP districts are preserved', async () => {
    const res = await request(app).get('/api/v1/cities/districts?state=uttar-pradesh');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.length, 75);

    const lucknow = res.body.data.find((d: any) => d.name === 'Lucknow');
    assert.ok(lucknow);
    assert.equal(lucknow.division, 'Lucknow Division');
    assert.equal(lucknow.headquarters, 'Lucknow');
    assert.ok(lucknow.cityCount >= 4);
  });

  it('14. Alternate Names Search — Finds cities by historic and common alternate spellings', async () => {
    // Search "Prayagraj" or "Allahabad"
    const allahabadRes = await request(app).get('/api/v1/cities?search=Allahabad');
    assert.equal(allahabadRes.status, 200);
    assert.ok(allahabadRes.body.data.some((c: any) => c.name.includes('Prayagraj')));

    // Search "Bombay" finds Mumbai
    const bombayRes = await request(app).get('/api/v1/cities?search=Bombay');
    assert.equal(bombayRes.status, 200);
    assert.ok(bombayRes.body.data.some((c: any) => c.name.includes('Mumbai')));

    // Search "Gurgaon" finds Gurugram
    const gurgaonRes = await request(app).get('/api/v1/cities?search=Gurgaon');
    assert.equal(gurgaonRes.status, 200);
    assert.ok(gurgaonRes.body.data.some((c: any) => c.name.includes('Gurugram')));
  });

  it('15. Empty State Graceful Handling — Returns zero metrics when no problems exist', async () => {
    const res = await request(app).get('/api/v1/analytics/patna');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.summary.totalReports, 0);
    assert.equal(res.body.data.summary.resolutionRate, 0);
    assert.deepEqual(res.body.data.categories, []);
  });
});
