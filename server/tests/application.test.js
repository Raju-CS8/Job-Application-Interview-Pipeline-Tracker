const request = require('supertest');
const app = require('../src/app');

async function createAuthToken(email = 'dev1@example.com') {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Developer User',
    email,
    password: 'Password123',
  });
  return res.body.data.token;
}

describe('Applications & Interviews API (/api/applications)', () => {
  test('creates an application with initial statusHistory and rejects invalid salary bounds', async () => {
    const token = await createAuthToken();

    const invalidSalary = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({
        company: 'Acme Corp',
        role: 'Backend Engineer',
        salaryMin: 2500000,
        salaryMax: 1800000,
      });
    expect(invalidSalary.status).toBe(400);

    const res = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({
        company: 'Atlassian',
        role: 'Full-Stack Engineer',
        location: 'Bengaluru',
        workMode: 'remote',
        status: 'applied',
        priority: 'high',
        source: 'Referral',
        salaryMin: 2000000,
        salaryMax: 2800000,
        tags: ['React', 'Node.js'],
      });

    expect(res.status).toBe(201);
    expect(res.body.data.application.company).toBe('Atlassian');
    expect(res.body.data.application.statusHistory).toHaveLength(1);
    expect(res.body.data.application.statusHistory[0].toStatus).toBe('applied');
  });

  test('supports filtering, search, pagination, status transitions, and user isolation', async () => {
    const tokenA = await createAuthToken('usera@example.com');
    const tokenB = await createAuthToken('userb@example.com');

    const createdA = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        company: 'Postman',
        role: 'Node.js Developer',
        status: 'applied',
        priority: 'high',
        source: 'Company Site',
      });

    await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({
        company: 'Razorpay',
        role: 'React Engineer',
        status: 'screening',
        priority: 'medium',
        source: 'LinkedIn',
      });

    // Search + filter
    const listRes = await request(app)
      .get('/api/applications?search=Postman&priority=high')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.items).toHaveLength(1);
    expect(listRes.body.data.pagination.total).toBe(1);

    // Quick status transition logs history
    const appId = createdA.body.data.application._id;
    const statusRes = await request(app)
      .patch(`/api/applications/${appId}/status`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ status: 'screening', note: 'Passed resume review' });
    expect(statusRes.status).toBe(200);
    expect(statusRes.body.data.application.status).toBe('screening');
    expect(statusRes.body.data.application.statusHistory).toHaveLength(2);

    // User isolation: User B cannot view or delete User A's application
    const forbiddenRead = await request(app)
      .get(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(forbiddenRead.status).toBe(404);

    const forbiddenDelete = await request(app)
      .delete(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(forbiddenDelete.status).toBe(404);
  });

  test('schedules, updates, lists, and deletes interview rounds with automatic stage promotion', async () => {
    const token = await createAuthToken('interviews@example.com');

    const created = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({
        company: 'Stripe',
        role: 'Full-Stack Engineer',
        status: 'applied',
      });

    const appId = created.body.data.application._id;
    const scheduledDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString();

    const addInterview = await request(app)
      .post(`/api/applications/${appId}/interviews`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        roundName: 'Technical Round 1',
        scheduledAt: scheduledDate,
        durationMinutes: 60,
        interviewer: 'Jane Doe',
      });

    expect(addInterview.status).toBe(201);
    expect(addInterview.body.data.application.status).toBe('interview');
    expect(addInterview.body.data.application.interviews).toHaveLength(1);

    const interviewId = addInterview.body.data.application.interviews[0]._id;

    // Aggregated interviews endpoint
    const allInterviews = await request(app)
      .get('/api/applications/interviews/all')
      .set('Authorization', `Bearer ${token}`);
    expect(allInterviews.status).toBe(200);
    expect(allInterviews.body.data.interviews).toHaveLength(1);
    expect(allInterviews.body.data.interviews[0].company).toBe('Stripe');

    // Update round outcome
    const updateRound = await request(app)
      .patch(`/api/applications/${appId}/interviews/${interviewId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ outcome: 'passed', notes: 'Strong API design discussion' });
    expect(updateRound.status).toBe(200);
    expect(updateRound.body.data.application.interviews[0].outcome).toBe('passed');

    // Delete round
    const deleteRound = await request(app)
      .delete(`/api/applications/${appId}/interviews/${interviewId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(deleteRound.status).toBe(200);
    expect(deleteRound.body.data.application.interviews).toHaveLength(0);
  });

  test('returns 400 for malformed ObjectId and deletes application cleanly', async () => {
    const token = await createAuthToken('delete@example.com');

    const badId = await request(app)
      .get('/api/applications/not-a-valid-id')
      .set('Authorization', `Bearer ${token}`);
    expect(badId.status).toBe(400);

    const created = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({ company: 'Zoho', role: 'Software Engineer' });
    const appId = created.body.data.application._id;

    const delRes = await request(app)
      .delete(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(delRes.status).toBe(200);

    const afterDel = await request(app)
      .get(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(afterDel.status).toBe(404);
  });

  test('validates partial update salary bounds, invalid URLs, and missing interview rounds', async () => {
    const token = await createAuthToken('edgecases@example.com');

    const created = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({
        company: 'Vercel',
        role: 'Full-Stack Engineer',
        salaryMin: 2000000,
        salaryMax: 2800000,
        status: 'applied',
      });
    const appId = created.body.data.application._id;

    // Partial update violating existing salaryMin
    const badPartialSalary = await request(app)
      .put(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ salaryMax: 1500000 });
    expect(badPartialSalary.status).toBe(400);

    // Invalid job URL
    const badUrl = await request(app)
      .put(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ jobUrl: 'not-a-url' });
    expect(badUrl.status).toBe(400);

    // Valid full update with status change appends statusHistory
    const validUpdate = await request(app)
      .put(`/api/applications/${appId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        status: 'screening',
        statusNote: 'Recruiter call booked',
        salaryMax: 3000000,
        jobUrl: 'https://vercel.com/careers',
      });
    expect(validUpdate.status).toBe(200);
    expect(validUpdate.body.data.application.status).toBe('screening');
    expect(validUpdate.body.data.application.statusHistory).toHaveLength(2);

    // Updating non-existent interview round returns 404
    const missingRound = await request(app)
      .patch(`/api/applications/${appId}/interviews/507f1f77bcf86cd799439011`)
      .set('Authorization', `Bearer ${token}`)
      .send({ outcome: 'passed' });
    expect(missingRound.status).toBe(404);
  });
});
