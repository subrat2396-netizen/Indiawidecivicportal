import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { app } from '../src/app';
import { prisma } from '../src/config/prisma';
import { HierarchyInitService } from '../src/services/hierarchyInitService';
import { EscalationService } from '../src/services/escalationService';
import { AssignmentService } from '../src/services/assignmentService';
import { ExtensionService } from '../src/services/extensionService';

describe('Hierarchical Worker Management & Escalation Engine Suite', () => {
  let adminToken = '';
  let supervisorToken = '';
  let workerToken = '';
  let citizenToken = '';

  const adminId = 'test-hier-admin';
  const supervisorId = 'test-hier-supervisor';
  const workerId = 'test-hier-worker';
  const citizenId = 'test-hier-citizen';
  let createdProblemId = '';

  before(async () => {
    // 1. Initialize Default Hierarchy (Departments, Designations, SLA Rules)
    await HierarchyInitService.initializeDefaults();

    const passwordHash = await bcrypt.hash('password123', 10);

    // Get Electrical Department and Supervisor Designation
    const dept = await prisma.department.findFirst({ where: { code: 'electrical' } });
    const desigWorker = await prisma.designation.findFirst({ where: { code: 'FIELD_WORKER' } });
    const desigSupervisor = await prisma.designation.findFirst({ where: { code: 'SUPERVISOR' } });

    // Create Admin
    await prisma.user.upsert({
      where: { id: adminId },
      update: {},
      create: {
        id: adminId,
        name: 'Chief Commissioner Admin',
        email: 'chief.admin@fmc-test.gov.in',
        phone: '+919900000001',
        passwordHash,
        role: 'super_admin',
        roleLabel: 'Super Administrator',
        verificationStatus: 'verified',
        accountStatus: 'active',
        state: 'Karnataka',
        district: 'Bengaluru Urban',
        cityId: 'bengaluru',
        ward: '82',
      },
    });

    // Create Supervisor
    await prisma.user.upsert({
      where: { id: supervisorId },
      update: {},
      create: {
        id: supervisorId,
        name: 'Supervisor Vikram Rao',
        email: 'vikram.supervisor@fmc-test.gov.in',
        phone: '+919900000002',
        passwordHash,
        role: 'officer',
        roleLabel: 'Electrical Field Supervisor',
        verificationStatus: 'verified',
        accountStatus: 'active',
        departmentId: dept?.id,
        designationId: desigSupervisor?.id,
        state: 'Karnataka',
        district: 'Bengaluru Urban',
        cityId: 'bengaluru',
        ward: '82',
      },
    });

    // Create Worker Reporting to Supervisor
    await prisma.user.upsert({
      where: { id: workerId },
      update: {
        supervisorId,
        departmentId: dept?.id,
        designationId: desigWorker?.id,
      },
      create: {
        id: workerId,
        name: 'Electrician Suresh Patil',
        email: 'suresh.worker@fmc-test.gov.in',
        phone: '+919900000003',
        passwordHash,
        role: 'worker',
        roleLabel: 'Field Electrician',
        verificationStatus: 'verified',
        accountStatus: 'active',
        departmentId: dept?.id,
        designationId: desigWorker?.id,
        supervisorId: supervisorId,
        employeeId: 'EMP-ELEC-4401',
        state: 'Karnataka',
        district: 'Bengaluru Urban',
        cityId: 'bengaluru',
        ward: '82',
      },
    });

    // Create WorkerProfile for Suresh
    await prisma.workerProfile.upsert({
      where: { userId: workerId },
      update: { departmentId: dept?.id },
      create: {
        userId: workerId,
        trade: 'ELECTRICAL',
        employeeId: 'EMP-ELEC-4401',
        departmentId: dept?.id,
        currentWorkload: 0,
        isAvailable: true,
      },
    });

    // Create Citizen
    await prisma.user.upsert({
      where: { id: citizenId },
      update: {},
      create: {
        id: citizenId,
        name: 'Citizen Meera Joshi',
        email: 'meera.citizen@fmc-test.in',
        phone: '+919900000004',
        passwordHash,
        role: 'citizen',
        roleLabel: 'Verified Citizen',
        verificationStatus: 'verified',
        state: 'Karnataka',
        district: 'Bengaluru Urban',
        cityId: 'bengaluru',
        ward: '82',
      },
    });

    // Login each to acquire tokens
    const adminLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ emailOrPhone: 'chief.admin@fmc-test.gov.in', password: 'password123' });
    adminToken = adminLogin.body.data.token;

    const supLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ emailOrPhone: 'vikram.supervisor@fmc-test.gov.in', password: 'password123' });
    supervisorToken = supLogin.body.data.token;

    const workerLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ emailOrPhone: 'suresh.worker@fmc-test.gov.in', password: 'password123' });
    workerToken = workerLogin.body.data.token;

    const citizenLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ emailOrPhone: 'meera.citizen@fmc-test.in', password: 'password123' });
    citizenToken = citizenLogin.body.data.token;
  });

  after(async () => {
    // Cleanup created problem and relations
    if (createdProblemId) {
      await prisma.problem.deleteMany({ where: { id: createdProblemId } });
    }
  });

  it('Step 1: Hierarchy defaults are properly initialized', async () => {
    const depts = await prisma.department.findMany();
    assert.ok(depts.length >= 10, 'Standard 10 departments must exist');

    const designations = await prisma.designation.findMany({ orderBy: { level: 'asc' } });
    assert.ok(designations.length >= 8, 'At least 8-level designations must exist');
    assert.equal(designations[0].code, 'FIELD_WORKER');
    assert.equal(designations[designations.length - 1].code, 'COMMISSIONER');

    const rules = await prisma.slaRule.findMany();
    assert.ok(rules.length >= 4, 'SLA rules for all severities must exist');
  });

  it('Step 2: Retrieve departments list via API', async () => {
    const res = await request(app)
      .get('/api/v1/hierarchy/departments')
      .set('Authorization', `Bearer ${adminToken}`);

    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.data));
    assert.ok(res.body.data.length >= 10);
  });

  it('Step 3: Retrieve designations hierarchy via API', async () => {
    const res = await request(app)
      .get('/api/v1/hierarchy/designations')
      .set('Authorization', `Bearer ${adminToken}`);

    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.data));
    const supervisorDesig = res.body.data.find((d: any) => d.code === 'SUPERVISOR');
    assert.ok(supervisorDesig);
    assert.equal(supervisorDesig.canSupervise, true);
    assert.equal(supervisorDesig.canApproveExtensions, true);
  });

  it('Step 4: Report a complaint and verify auto-assignment & SLA deadline calculation', async () => {
    const res = await request(app)
      .post('/api/v1/problems')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({
        title: 'Dangerous exposed high-voltage feeder cable in Ward 82',
        description: 'Underground junction box opened after heavy rain with exposed live cables.',
        category: 'electrical',
        severity: 'high',
        lat: 12.9716,
        lng: 77.5946,
        address: '100 Feet Road, Indiranagar',
        locality: 'Indiranagar',
        ward: '82',
        cityId: 'bengaluru',
      });

    assert.equal(res.status, 201);
    createdProblemId = res.body.data.id;
    assert.ok(createdProblemId);

    // Verify problem in DB has SLA deadlines
    const problem = await prisma.problem.findUnique({
      where: { id: createdProblemId },
      include: { assignedWorker: true, department: true },
    });

    assert.ok(problem);
    assert.ok(problem.slaResolutionDeadline, 'SLA resolution deadline must be calculated');
    assert.ok(problem.slaNextEscalationDeadline, 'SLA next escalation deadline must be calculated');
    assert.equal(problem.status, 'assigned');
    assert.equal(problem.assignedWorkerId, workerId, 'Auto-assignment should route to Suresh (Electrical, Ward 82)');
  });

  it('Step 5: Process automatic SLA escalation from Worker to Supervisor', async () => {
    // Manually force problem deadline to the past to simulate overdue SLA
    await prisma.problem.update({
      where: { id: createdProblemId },
      data: {
        slaNextEscalationDeadline: new Date(Date.now() - 1000 * 60 * 60), // 1 hour ago
      },
    });

    // Run escalation scan
    const scanResult = await EscalationService.checkAndProcessEscalations();
    assert.ok(scanResult.processedCount >= 1, 'Overdue ticket must be escalated');

    // Verify ticket in DB
    const escalatedProblem = await prisma.problem.findUnique({
      where: { id: createdProblemId },
      include: { escalatedToUser: true, escalations: true },
    });

    assert.ok(escalatedProblem);
    assert.equal(escalatedProblem.isEscalated, true);
    assert.equal(escalatedProblem.currentEscalationLevel, 1);
    assert.equal(escalatedProblem.escalatedToUserId, supervisorId, 'Escalated to direct supervisor Vikram');
    assert.ok(escalatedProblem.escalations.length >= 1, 'Escalation history record must be created');
  });

  it('Step 6: Worker requests SLA extension for ground delay', async () => {
    const res = await request(app)
      .post('/api/v1/escalation/extensions/request')
      .set('Authorization', `Bearer ${workerToken}`)
      .send({
        problemId: createdProblemId,
        requestedHours: 24,
        reason: 'Heavy rain flooded trench; pumping equipment required before cable splicing.',
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.data.requestedHours, 24);
    assert.equal(res.body.data.status, 'pending');
  });

  it('Step 7: Supervisor approves SLA extension request and extends deadline', async () => {
    // Find pending request
    const pendingReq = await prisma.extensionRequest.findFirst({
      where: { problemId: createdProblemId, status: 'pending' },
    });
    assert.ok(pendingReq);

    const prevProblem = await prisma.problem.findUnique({ where: { id: createdProblemId } });
    const prevDeadline = prevProblem!.slaResolutionDeadline!.getTime();

    const res = await request(app)
      .post(`/api/v1/escalation/extensions/${pendingReq.id}/review`)
      .set('Authorization', `Bearer ${supervisorToken}`)
      .send({
        status: 'approved',
        reviewNotes: 'Verified ground conditions. 24h water pumping extension granted.',
      });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.status, 'approved');

    // Verify resolution deadline was pushed forward
    const updatedProblem = await prisma.problem.findUnique({ where: { id: createdProblemId } });
    const newDeadline = updatedProblem!.slaResolutionDeadline!.getTime();
    assert.ok(newDeadline > prevDeadline, 'Resolution deadline must be extended');
  });

  it('Step 8: Supervisor pauses and resumes SLA for verified ground condition', async () => {
    // Pause SLA
    const pauseRes = await request(app)
      .post('/api/v1/escalation/pause')
      .set('Authorization', `Bearer ${supervisorToken}`)
      .send({
        problemId: createdProblemId,
        reason: 'Site access blocked by emergency police cordoning',
      });

    assert.equal(pauseRes.status, 200);
    assert.equal(pauseRes.body.data.isSlaPaused, true);

    // Resume SLA
    const resumeRes = await request(app)
      .post('/api/v1/escalation/resume')
      .set('Authorization', `Bearer ${supervisorToken}`)
      .send({ problemId: createdProblemId });

    assert.equal(resumeRes.status, 200);
    assert.equal(resumeRes.body.data.isSlaPaused, false);
  });

  it('Step 9: Emergency Life-Safety Escalation upgrades severity to critical', async () => {
    const res = await request(app)
      .post('/api/v1/escalation/emergency')
      .set('Authorization', `Bearer ${supervisorToken}`)
      .send({
        problemId: createdProblemId,
        reason: 'Live sparking adjacent to primary school boundary wall',
      });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.severity, 'critical');
    assert.equal(res.body.data.isEscalated, true);

    const problem = await prisma.problem.findUnique({
      where: { id: createdProblemId },
      include: { escalations: { orderBy: { escalatedAt: 'desc' } } },
    });
    assert.equal(problem?.escalations[0].escalationLevel, 99, 'Level 99 Emergency Code logged');
  });

  it('Step 10: Supervisor Dashboard fetches team metrics, subordinates, and escalated tickets', async () => {
    const res = await request(app)
      .get('/api/v1/escalation/supervisor-dashboard')
      .set('Authorization', `Bearer ${supervisorToken}`);

    assert.equal(res.status, 200);
    const data = res.body.data;
    assert.ok(data.metrics);
    assert.ok(data.teamMembers.length >= 1, 'Supervisor Vikram should see worker Suresh');
    assert.ok(data.escalatedToMe.length >= 1, 'Supervisor should see ticket escalated to him');
  });
});
