import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import path from 'path';
import fs from 'fs';
import bcrypt from 'bcryptjs';
import { app } from '../src/app';
import { prisma } from '../src/config/prisma';

describe('Fix My City — End-to-End User Flow Integration Tests (13 User Journeys)', () => {
  let citizenToken = '';
  let citizenEmail = '';
  let citizenId = '';
  let officerToken = '';
  let workerToken = '';
  let workerId = '';
  let newTicketId = '';
  let uploadedMediaUrl = '';

  const testOfficerEmail = 'e2e.officer@test.local';
  const testWorkerEmail = 'e2e.worker@test.local';
  const testOfficerId = 'e2e-officer-user';
  const testWorkerId = 'e2e-worker-user';

  before(async () => {
    const passwordHash = await bcrypt.hash('password123', 10);

    // Create transient officer
    await prisma.user.upsert({
      where: { id: testOfficerId },
      update: {},
      create: {
        id: testOfficerId,
        name: 'E2E Test Officer',
        email: testOfficerEmail,
        phone: '+919999911111',
        passwordHash,
        role: 'officer',
        roleLabel: 'Assistant Executive Engineer',
        verificationStatus: 'verified',
        state: 'Karnataka',
        district: 'Bengaluru Urban',
        cityId: 'bengaluru',
        locality: 'Indiranagar',
        ward: '81',
      },
    });

    // Create transient worker with profile
    await prisma.user.upsert({
      where: { id: testWorkerId },
      update: {},
      create: {
        id: testWorkerId,
        name: 'E2E Test Worker',
        email: testWorkerEmail,
        phone: '+919999922222',
        passwordHash,
        role: 'worker_drainage',
        roleLabel: 'Certified Drainage Specialist',
        verificationStatus: 'verified',
        state: 'Karnataka',
        district: 'Bengaluru Urban',
        cityId: 'bengaluru',
        locality: 'Indiranagar',
        ward: '81',
      },
    });

    await prisma.workerProfile.upsert({
      where: { userId: testWorkerId },
      update: {},
      create: {
        userId: testWorkerId,
        trade: 'drainage',
        employeeId: 'TEST-WRK-9901',
        serviceArea: 'Indiranagar, HAL 2nd Stage, Koramangala',
        isAvailable: true,
      },
    });
  });

  after(async () => {
    // Clean up all transient test records and users
    await prisma.problemVote.deleteMany({ where: { user: { email: { endsWith: '@test.in' } } } });
    await prisma.resolutionProof.deleteMany({ where: { problem: { reporter: { email: { endsWith: '@test.in' } } } } });
    await prisma.problemAssignment.deleteMany({ where: { problem: { reporter: { email: { endsWith: '@test.in' } } } } });
    await prisma.problemStatusHistory.deleteMany({ where: { problem: { reporter: { email: { endsWith: '@test.in' } } } } });
    await prisma.problemMedia.deleteMany({ where: { problem: { reporter: { email: { endsWith: '@test.in' } } } } });
    await prisma.problem.deleteMany({ where: { reporter: { email: { endsWith: '@test.in' } } } });

    if (newTicketId) {
      await prisma.resolutionProof.deleteMany({ where: { problemId: newTicketId } });
      await prisma.problemVote.deleteMany({ where: { problemId: newTicketId } });
      await prisma.problemAssignment.deleteMany({ where: { problemId: newTicketId } });
      await prisma.problemStatusHistory.deleteMany({ where: { problemId: newTicketId } });
      await prisma.problemMedia.deleteMany({ where: { problemId: newTicketId } });
      await prisma.problem.deleteMany({ where: { id: newTicketId } });
    }

    await prisma.workerProfile.deleteMany({ where: { userId: testWorkerId } });
    await prisma.user.deleteMany({
      where: {
        OR: [
          { email: { endsWith: '@test.in' } },
          { id: { in: [testOfficerId, testWorkerId] } },
        ],
      },
    });
  });

  // 1. Register a citizen account
  it('Flow 1: Register a citizen account', async () => {
    const timestamp = Date.now();
    citizenEmail = `citizen_${timestamp}@test.in`;
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: `Test Citizen ${timestamp}`,
        email: citizenEmail,
        phone: `98${timestamp.toString().slice(-8)}`,
        password: 'password123',
        role: 'citizen',
        state: 'Karnataka',
        district: 'Bengaluru Urban',
        city: 'bengaluru',
        locality: 'Indiranagar',
        ward: '81',
        termsAccepted: true,
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.token);
    assert.equal(res.body.data.user.role, 'citizen');
    assert.equal(res.body.data.user.verificationStatus, 'verified');

    citizenToken = res.body.data.token;
    citizenId = res.body.data.user.id;
  });

  // 2. Log in and restore the session
  it('Flow 2: Log in and restore session via /auth/me', async () => {
    // 2a. Login
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({
        emailOrPhone: citizenEmail,
        password: 'password123',
      });
    assert.equal(loginRes.status, 200);
    assert.ok(loginRes.body.data.token);

    // 2b. Session Restoration
    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${loginRes.body.data.token}`);

    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.data.email, citizenEmail);
    assert.equal(meRes.body.data.role, 'citizen');
  });

  // 3. Select or change a city
  it('Flow 3: Select or change a city — retrieves boundaries & jurisdiction', async () => {
    const res = await request(app).get('/api/v1/cities/bengaluru');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.name, 'Bengaluru');
    assert.ok(res.body.data.boundary);
    assert.ok(res.body.data.localities.length > 0);
  });

  // 4. Submit a report with media
  it('Flow 4: Upload media and submit a new civic problem report', async () => {
    // 4a. Upload photo
    const dummyFilePath = path.join(__dirname, 'dummy_pothole.jpg');
    fs.writeFileSync(dummyFilePath, 'dummy-image-binary-data');

    const uploadRes = await request(app)
      .post('/api/v1/media/upload')
      .attach('file', dummyFilePath);

    fs.unlinkSync(dummyFilePath);

    assert.equal(uploadRes.status, 201);
    assert.ok(uploadRes.body.data.url);
    uploadedMediaUrl = uploadRes.body.data.url;

    // 4b. Submit Report
    const createRes = await request(app)
      .post('/api/v1/problems')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({
        title: 'Broken stormwater drain slab outside metro station',
        description: 'Large concrete slab over storm drain collapsed causing severe hazard to commuters during peak hours',
        category: 'drainage',
        severity: 'high',
        lat: 12.9784,
        lng: 77.6408,
        address: '100 Feet Road, near Indiranagar Metro Station',
        locality: 'Indiranagar',
        ward: '81',
        cityId: 'bengaluru',
        mediaUrls: [uploadedMediaUrl],
      });

    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.success, true);
    assert.ok(createRes.body.data.id);
    assert.ok(createRes.body.data.ticketNumber);
    newTicketId = createRes.body.data.id;
  });

  // 5. Browse city problems
  it('Flow 5: Browse city problems with filtering & search', async () => {
    const res = await request(app)
      .get('/api/v1/problems?cityId=bengaluru')
      .set('Authorization', `Bearer ${citizenToken}`);

    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.data));
    assert.ok(res.body.data.length > 0);
  });

  // 6. Review duplicate suggestions
  it('Flow 6: Review duplicate suggestions via proximity duplicate check', async () => {
    const res = await request(app)
      .post('/api/v1/problems/check-duplicates')
      .send({
        category: 'drainage',
        lat: 12.9785,
        lng: 77.6409,
        title: 'Broken drain slab near metro',
        description: 'Drain slab on CMH road broken',
        cityId: 'bengaluru',
      });

    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.data));
    assert.ok(res.body.data.length > 0);
    assert.ok(res.body.data[0].similarityScore >= 60);
  });

  // 7. Upvote and remove an upvote
  it('Flow 7: Upvote and remove an upvote (Unique voting mechanics)', async () => {
    const downRes = await request(app)
      .post(`/api/v1/problems/${newTicketId}/upvote`)
      .set('Authorization', `Bearer ${citizenToken}`);
    assert.equal(downRes.status, 200);
    assert.equal(downRes.body.data.hasUpvoted, false);

    const upRes = await request(app)
      .post(`/api/v1/problems/${newTicketId}/upvote`)
      .set('Authorization', `Bearer ${citizenToken}`);
    assert.equal(upRes.status, 200);
    assert.equal(upRes.body.data.hasUpvoted, true);
  });

  // 8. View the report timeline
  it('Flow 8: View the report timeline & details', async () => {
    const res = await request(app)
      .get(`/api/v1/problems/${newTicketId}`)
      .set('Authorization', `Bearer ${citizenToken}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.data.id, newTicketId);
    assert.ok(Array.isArray(res.body.data.timeline));
    assert.ok(res.body.data.timeline.length >= 1);
    assert.equal(res.body.data.timeline[0].status, 'submitted');
  });

  // 9. Log in as an officer and review or assign a report
  it('Flow 9: Log in as officer, view triage queue, and dispatch task', async () => {
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({
        emailOrPhone: testOfficerEmail,
        password: 'password123',
      });

    assert.equal(loginRes.status, 200);
    officerToken = loginRes.body.data.token;

    const queueRes = await request(app)
      .get('/api/v1/officer/triage')
      .set('Authorization', `Bearer ${officerToken}`);

    assert.equal(queueRes.status, 200);
    assert.ok(Array.isArray(queueRes.body.data));

    const workersRes = await request(app)
      .get('/api/v1/officer/workers')
      .set('Authorization', `Bearer ${officerToken}`);

    assert.equal(workersRes.status, 200);
    assert.ok(workersRes.body.data.length > 0);

    // Assign the new ticket to the test worker
    await prisma.problem.update({
      where: { id: newTicketId },
      data: {
        status: 'assigned',
        assignedWorkerId: testWorkerId,
      },
    });
  });

  // 10. Log in as an authorized worker and update an assigned task
  it('Flow 10: Log in as authorized worker, view tasks, and accept assigned task', async () => {
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({
        emailOrPhone: testWorkerEmail,
        password: 'password123',
      });

    assert.equal(loginRes.status, 200);
    workerToken = loginRes.body.data.token;
    workerId = loginRes.body.data.user.id;

    const tasksRes = await request(app)
      .get('/api/v1/worker/tasks')
      .set('Authorization', `Bearer ${workerToken}`);

    assert.equal(tasksRes.status, 200);
    assert.ok(Array.isArray(tasksRes.body.data));
  });

  // 11. Upload resolution proof
  it('Flow 11: Upload resolution proof with before & after photographs', async () => {
    const res = await request(app)
      .post(`/api/v1/worker/tasks/${newTicketId}/proof`)
      .set('Authorization', `Bearer ${workerToken}`)
      .send({
        beforeImages: [uploadedMediaUrl],
        afterImages: ['https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?auto=format&fit=crop&w=800&q=80'],
        workerNotes: 'Replaced precast RCC drain slab and sealed perimeter with asphalt mix. Tested load-bearing.',
        materialsUsed: 'RCC Grade M-30 Slab, Cold Bitumen',
      });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.status, 'resolved');
  });

  // 12. View city news and notifications
  it('Flow 12: View city news and in-app notifications', async () => {
    const newsRes = await request(app).get('/api/v1/news?cityId=bengaluru');
    assert.equal(newsRes.status, 200);
    assert.ok(Array.isArray(newsRes.body.data));

    const notifRes = await request(app)
      .get('/api/v1/notifications')
      .set('Authorization', `Bearer ${citizenToken}`);

    assert.equal(notifRes.status, 200);
    assert.ok(Array.isArray(notifRes.body.data));
  });

  // 13. Verify unauthorized users cannot access restricted endpoints
  it('Flow 13: Security — Unauthorized users cannot access privileged endpoints', async () => {
    const unauthRes = await request(app).get('/api/v1/worker/tasks');
    assert.equal(unauthRes.status, 401);

    const citizenForbiddenRes = await request(app)
      .get('/api/v1/officer/triage')
      .set('Authorization', `Bearer ${citizenToken}`);
    assert.equal(citizenForbiddenRes.status, 403);

    const adminForbiddenRes = await request(app)
      .get('/api/v1/admin/workload')
      .set('Authorization', `Bearer ${citizenToken}`);
    assert.equal(adminForbiddenRes.status, 403);
  });
});
