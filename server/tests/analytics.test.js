const request = require('supertest');
const app = require('../src/app');

describe('Analytics API (/api/analytics/overview)', () => {
  test('aggregates stage breakdown, response rate, source stats, interviews, and follow-ups', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Analytics Tester',
      email: 'analytics@example.com',
      password: 'Password123',
      weeklyGoal: 10,
    });
    const token = reg.body.data.token;

    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    // 1. Applied app with overdue follow-up
    await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({
        company: 'Freshworks',
        role: 'MERN Engineer',
        status: 'applied',
        source: 'LinkedIn',
        followUpDate: yesterday,
      });

    // 2. Offer app via Referral
    await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({
        company: 'Postman',
        role: 'Backend Engineer',
        status: 'offer',
        source: 'Referral',
      });

    // 3. Interview app with scheduled upcoming round
    const interviewApp = await request(app)
      .post('/api/applications')
      .set('Authorization', `Bearer ${token}`)
      .send({
        company: 'Atlassian',
        role: 'Full-Stack Engineer',
        status: 'screening',
        source: 'Referral',
      });

    await request(app)
      .post(`/api/applications/${interviewApp.body.data.application._id}/interviews`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        roundName: 'System Design',
        scheduledAt: tomorrow,
      });

    const res = await request(app)
      .get('/api/analytics/overview')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const { summary, stageBreakdown, sourceEffectiveness, upcomingInterviews, followUps } =
      res.body.data;

    expect(summary.totalApplications).toBe(3);
    expect(summary.offersCount).toBe(1);
    expect(summary.interviewStageCount).toBe(2);
    expect(summary.responseRate).toBe(67); // 2 responded out of 3 submitted
    expect(summary.weeklyGoal).toBe(10);

    const offerStage = stageBreakdown.find((s) => s.stage === 'offer');
    expect(offerStage.count).toBe(1);

    const referralSource = sourceEffectiveness.find((s) => s.source === 'Referral');
    expect(referralSource.total).toBe(2);
    expect(referralSource.responseRate).toBe(100);

    expect(upcomingInterviews).toHaveLength(1);
    expect(upcomingInterviews[0].roundName).toBe('System Design');

    expect(followUps).toHaveLength(1);
    expect(followUps[0].company).toBe('Freshworks');
    expect(followUps[0].isOverdue).toBe(true);
  });

  test('returns clean zeroed metrics for a brand-new user with no applications', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Empty User',
      email: 'empty@example.com',
      password: 'Password123',
      weeklyGoal: 5,
    });

    const res = await request(app)
      .get('/api/analytics/overview')
      .set('Authorization', `Bearer ${reg.body.data.token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.summary.totalApplications).toBe(0);
    expect(res.body.data.summary.responseRate).toBe(0);
    expect(res.body.data.summary.offerRate).toBe(0);
    expect(res.body.data.summary.weeklyGoal).toBe(5);
    expect(res.body.data.stageBreakdown).toHaveLength(7);
    expect(res.body.data.upcomingInterviews).toEqual([]);
    expect(res.body.data.followUps).toEqual([]);
  });

  test('returns health status and 404 JSON for unknown routes', async () => {
    const health = await request(app).get('/api/health');
    expect(health.status).toBe(200);
    expect(health.body.status).toBe('ok');

    const notFound = await request(app).get('/api/nonexistent-endpoint');
    expect(notFound.status).toBe(404);
    expect(notFound.body.success).toBe(false);
  });
});
