import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/config/prisma';

describe('Community Ideas & Government Resource Reuse Platform Suite', () => {
  let citizenToken: string;
  let officerToken: string;
  let supervisorToken: string;
  let workerToken: string;

  let createdIdeaId1: string;
  let createdIdeaId2: string;
  let createdCommentId: string;
  let testComplaintId: string;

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

    // Create a temporary complaint for linking
    const probRes = await request(app)
      .post('/api/v1/problems')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({
        title: 'Broken boundary wall near disused dispensary',
        description: 'Exposed perimeter wall collapse along footpath.',
        category: 'public_infrastructure',
        severity: 'medium',
        lat: 12.9716,
        lng: 77.5946,
        address: '100 Feet Road, Indiranagar',
        locality: 'Indiranagar',
        ward: '82',
        cityId: 'bengaluru',
      });
    testComplaintId = probRes.body.data.id;
  });

  after(async () => {
    if (createdIdeaId1) {
      await prisma.idea.deleteMany({ where: { id: createdIdeaId1 } });
    }
    if (createdIdeaId2) {
      await prisma.idea.deleteMany({ where: { id: createdIdeaId2 } });
    }
    if (testComplaintId) {
      await prisma.problem.deleteMany({ where: { id: testComplaintId } });
    }
  });

  // ==========================================
  // Part 1: Suggest an Improvement (Standard Idea)
  // ==========================================
  it('1. Citizen submits a community improvement idea', async () => {
    const res = await request(app)
      .post('/api/v1/ideas')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({
        title: 'Protected Cycle Lane and Green Corridor on 100 Feet Road',
        description: 'A segregated 2.5km cycling corridor with solar bollard illumination connecting Metro station to residential colonies.',
        category: 'transport_mobility',
        ideaType: 'improvement',
        cityId: 'bengaluru',
        locality: 'Indiranagar',
        address: '100 Feet Road',
        problemAddressed: 'Frequent cyclist collisions with vehicular traffic during rush hour',
        proposedSolution: 'Install rubber curb delineators and green-colored asphalt surface with solar cats-eyes',
        expectedBenefits: 'Zero cyclist accidents, reduced short-trip car usage, zero carbon emissions',
        estimatedPeopleBenefited: 1500,
        isAuthorAnonymous: false,
      });

    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.data.id);
    assert.ok(res.body.data.ideaNumber.startsWith('IDEA-'));
    assert.strictEqual(res.body.data.status, 'submitted');
    assert.strictEqual(res.body.data.upvotesCount, 1);

    createdIdeaId1 = res.body.data.id;
  });

  // ==========================================
  // Part 2: Government Resource Reuse Proposal
  // ==========================================
  it('2. Citizen submits a Government Resource Reuse proposal', async () => {
    const res = await request(app)
      .post('/api/v1/ideas')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({
        title: 'Repurpose Vacant Municipal Pump House into Digital Study Library',
        description: 'The old Jal Sansthan pump house has been idle for 4 years. It has intact walls and power connection that can serve as a student study room.',
        category: 'resource_reuse',
        ideaType: 'resource_reuse',
        cityId: 'bengaluru',
        locality: 'Indiranagar',
        address: 'Opp. BDA Complex',
        expectedBenefits: 'Free quiet learning space for 60 students daily from surrounding neighborhoods',
        estimatedPeopleBenefited: 200,
        resourceDetails: {
          resourceName: 'Old Water Works Pump House #4',
          resourceType: 'building',
          currentCondition: 'underutilized',
          appearsUnused: true,
          currentApparentUse: 'Storage of rusty pipes',
          proposedAlternativeUse: 'Community Digital Library and Skill Center',
          expectedCommunityBenefit: 'Youth educational hub with computer access',
        },
      });

    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.data.id);
    assert.strictEqual(res.body.data.ideaType, 'resource_reuse');

    createdIdeaId2 = res.body.data.id;
  });

  // ==========================================
  // Part 3: Similar Idea Detection
  // ==========================================
  it('3. Detects similar existing ideas in the locality before submission', async () => {
    const res = await request(app)
      .post('/api/v1/ideas/check-similar')
      .send({
        title: 'Dedicated bicycle track on 100 Feet Road',
        description: 'Need cycling track connecting to Metro station for commuters',
        category: 'transport_mobility',
        cityId: 'bengaluru',
        locality: 'Indiranagar',
      });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(Array.isArray(res.body.data));
    assert.ok(res.body.data.length >= 1);
    assert.ok(res.body.data[0].similarityScore >= 45);
  });

  // ==========================================
  // Part 4: Public Ideas Feed with Filters
  // ==========================================
  it('4. Retrieves public ideas feed with category and city filtering', async () => {
    const res = await request(app).get('/api/v1/ideas?cityId=bengaluru&category=transport_mobility');

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(Array.isArray(res.body.data));
    assert.ok(res.body.data.some((i: any) => i.id === createdIdeaId1));
  });

  it('5. Filters ideas for Government Resource Reuse proposals only', async () => {
    const res = await request(app).get('/api/v1/ideas?cityId=bengaluru&ideaType=resource_reuse');

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(Array.isArray(res.body.data));
    assert.ok(res.body.data.some((i: any) => i.id === createdIdeaId2));
  });

  // ==========================================
  // Part 5: Idea Details & Upvote System
  // ==========================================
  it('6. Retrieves single idea details with resource data', async () => {
    const res = await request(app).get(`/api/v1/ideas/${createdIdeaId2}`);

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.data.id, createdIdeaId2);
    assert.ok(res.body.data.resourceDetails);
    assert.strictEqual(res.body.data.resourceDetails.resourceName, 'Old Water Works Pump House #4');
  });

  it('7. Upvote mechanics: toggles support uniquely and prevents duplicate votes', async () => {
    // Worker upvotes Idea 1
    const upRes = await request(app)
      .post(`/api/v1/ideas/${createdIdeaId1}/upvote`)
      .set('Authorization', `Bearer ${workerToken}`);

    assert.strictEqual(upRes.status, 200);
    assert.strictEqual(upRes.body.data.hasUpvoted, true);
    assert.strictEqual(upRes.body.data.upvotesCount, 2);

    // Worker toggles upvote off
    const removeRes = await request(app)
      .post(`/api/v1/ideas/${createdIdeaId1}/upvote`)
      .set('Authorization', `Bearer ${workerToken}`);

    assert.strictEqual(removeRes.status, 200);
    assert.strictEqual(removeRes.body.data.hasUpvoted, false);
    assert.strictEqual(removeRes.body.data.upvotesCount, 1);
  });

  it('8. Bookmarking: toggles saving an idea', async () => {
    const saveRes = await request(app)
      .post(`/api/v1/ideas/${createdIdeaId1}/save`)
      .set('Authorization', `Bearer ${citizenToken}`);

    assert.strictEqual(saveRes.status, 200);
    assert.strictEqual(saveRes.body.data.hasSaved, true);
    assert.strictEqual(saveRes.body.data.savesCount, 1);
  });

  // ==========================================
  // Part 6: Community Comments & Worker/Official Insights
  // ==========================================
  it('9. Community discussion: worker posts ground technical insight', async () => {
    const res = await request(app)
      .post(`/api/v1/ideas/${createdIdeaId1}/comments`)
      .set('Authorization', `Bearer ${workerToken}`)
      .send({
        comment: 'Ground check: Existing 100 Feet Road shoulder has 3 meters width suitable for precast curb installation.',
        commentType: 'feasibility_insight',
      });

    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.data.id);
    assert.strictEqual(res.body.data.commentType, 'feasibility_insight');

    createdCommentId = res.body.data.id;
  });

  it('10. Community discussion: citizen posts a reply to comment', async () => {
    const res = await request(app)
      .post(`/api/v1/ideas/${createdIdeaId1}/comments`)
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({
        comment: 'Great to hear! This will help students from National Public School commute safely.',
        parentId: createdCommentId,
      });

    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.data.parentId, createdCommentId);
  });

  // ==========================================
  // Part 7: Official Resource Verification & Review
  // ==========================================
  it('11. Authorized official verifies Government Asset ownership and feasibility', async () => {
    const res = await request(app)
      .patch(`/api/v1/ideas/${createdIdeaId2}/resource-verification`)
      .set('Authorization', `Bearer ${officerToken}`)
      .send({
        verificationStatus: 'ownership_verified',
        verifiedOwnership: 'Bruhat Bengaluru Mahanagara Palike (BWSSB Cell)',
        verifiedCondition: 'Structure intact, roof sound, plumbing requires upgrade',
        legalRestrictions: 'Public municipal land, no encumbrances',
        feasibilityAssessment: 'Highly feasible for community library conversion with minimal interior paint and electrical refurbishment.',
        verificationNotes: 'Site inspection completed by Assistant Executive Engineer.',
      });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.data.verificationStatus, 'ownership_verified');
  });

  it('12. Official approves verified proposal with budget allocation and status workflow', async () => {
    const res = await request(app)
      .patch(`/api/v1/ideas/${createdIdeaId2}/status`)
      .set('Authorization', `Bearer ${officerToken}`)
      .send({
        status: 'approved',
        reviewNotes: 'Approved under Ward Development Fund 2026 for youth educational center conversion.',
        estimatedCost: 350000,
      });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.data.status, 'approved');
    assert.strictEqual(res.body.data.estimatedCost, 350000);
  });

  // ==========================================
  // Part 8: Connect Ideas with Complaint System
  // ==========================================
  it('13. Links an urgent grievance complaint ticket to the idea', async () => {
    const res = await request(app)
      .post(`/api/v1/ideas/${createdIdeaId2}/link-problem`)
      .set('Authorization', `Bearer ${officerToken}`)
      .send({
        problemId: testComplaintId,
      });

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.data.linkedProblemId, testComplaintId);
  });

  // ==========================================
  // Part 9: Community Ideas Metrics
  // ==========================================
  it('14. Retrieves city ideas analytics metrics', async () => {
    const res = await request(app).get('/api/v1/ideas/metrics?cityId=bengaluru');

    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.data.totalIdeas >= 2);
    assert.ok(res.body.data.resourceReuseProposals >= 1);
    assert.ok(Array.isArray(res.body.data.categories));
  });
});
