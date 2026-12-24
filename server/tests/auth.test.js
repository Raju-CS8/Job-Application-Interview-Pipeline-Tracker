const request = require('supertest');
const app = require('../src/app');

describe('Auth API (/api/auth)', () => {
  const sampleUser = {
    name: 'Test Candidate',
    email: 'candidate@example.com',
    password: 'Password123',
    targetRole: 'MERN Developer',
    weeklyGoal: 12,
  };

  test('POST /api/auth/register creates a user and returns JWT without exposing password', async () => {
    const res = await request(app).post('/api/auth/register').send(sampleUser);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.email).toBe(sampleUser.email);
    expect(res.body.data.user.password).toBeUndefined();
    expect(res.body.data.user.weeklyGoal).toBe(12);
  });

  test('POST /api/auth/register rejects duplicate email with 409', async () => {
    await request(app).post('/api/auth/register').send(sampleUser);
    const res = await request(app).post('/api/auth/register').send(sampleUser);

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  test('POST /api/auth/register validates required fields and returns 400 with details', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: '123',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(Array.isArray(res.body.details)).toBe(true);
    expect(res.body.details.length).toBeGreaterThanOrEqual(2);
  });

  test('POST /api/auth/login authenticates valid credentials and rejects wrong password', async () => {
    await request(app).post('/api/auth/register').send(sampleUser);

    const okRes = await request(app).post('/api/auth/login').send({
      email: sampleUser.email,
      password: sampleUser.password,
    });
    expect(okRes.status).toBe(200);
    expect(okRes.body.data.token).toBeTruthy();

    const badRes = await request(app).post('/api/auth/login').send({
      email: sampleUser.email,
      password: 'WrongPassword',
    });
    expect(badRes.status).toBe(401);
  });

  test('GET & PATCH /api/auth/me requires token and updates profile', async () => {
    const unauth = await request(app).get('/api/auth/me');
    expect(unauth.status).toBe(401);

    const reg = await request(app).post('/api/auth/register').send(sampleUser);
    const token = reg.body.data.token;

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe(sampleUser.email);

    const patchRes = await request(app)
      .patch('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ targetRole: 'Staff Frontend Engineer', weeklyGoal: 15 });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.user.targetRole).toBe('Staff Frontend Engineer');
    expect(patchRes.body.data.user.weeklyGoal).toBe(15);
  });
});
