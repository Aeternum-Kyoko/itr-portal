import request from 'supertest';
import { app } from '../src/app';
import prisma from '../src/config/database';

// Test constants
const TEST_ADMIN = {
  email: 'admin@caos.edu',
  password: 'Admin@1234',
};

const TEST_STUDENT = {
  email: 'student@caos.edu',
  password: 'Student@1234',
};

const NEW_USER = {
  email: 'testuser-api@caos.edu',
  name: 'API Test User',
  password: 'TestPass@1234',
};

let adminCookie: string;
let studentCookie: string;
let studentAccessToken: string;

// ─── Cleanup before and after all tests ─────────────────────────────────────
beforeAll(async () => {
  await prisma.refreshToken.deleteMany({ where: { user: { email: NEW_USER.email } } }).catch(() => {});
  await prisma.user.deleteMany({ where: { email: NEW_USER.email } }).catch(() => {});
});

afterAll(async () => {
  await prisma.refreshToken.deleteMany({ where: { user: { email: NEW_USER.email } } }).catch(() => {});
  await prisma.user.deleteMany({ where: { email: NEW_USER.email } }).catch(() => {});
  await prisma.$disconnect();
});

// ─── Helper: Extract cookies from response ──────────────────────────────────
function extractCookies(res: request.Response): string {
  const cookies = res.headers['set-cookie'];
  if (!cookies) return '';
  const cookieArr = Array.isArray(cookies) ? cookies : [cookies];
  return cookieArr.map((c: string) => c.split(';')[0]).join('; ');
}

// ─── 1. Health Check ────────────────────────────────────────────────────────
describe('GET /api/health', () => {
  test('returns 200 with status ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.uptime).toBeDefined();
  });
});

// ─── 2. Register with valid data ────────────────────────────────────────────
describe('POST /api/auth/register', () => {
  test('valid data → 201 with user and accessToken cookie', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(NEW_USER);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user).toBeDefined();
    expect(res.body.data.user.email).toBe(NEW_USER.email);
    expect(res.headers['set-cookie']).toBeDefined();
    const cookies = res.headers['set-cookie'] as unknown as string[];
    expect(cookies.some((c) => c.startsWith('accessToken='))).toBe(true);
    expect(cookies.some((c) => c.startsWith('refreshToken='))).toBe(true);
  });

  test('duplicate email → 409 conflict', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(NEW_USER);
    expect(res.status).toBe(409);
  });

  test('invalid email → 400 validation error', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'not-an-email', name: 'Test', password: 'password123' });
    expect(res.status).toBe(400);
  });

  test('short password → 400 validation error', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'valid@caos.edu', name: 'Test', password: 'short' });
    expect(res.status).toBe(400);
  });
});

// ─── 3. Login with correct credentials ──────────────────────────────────────
describe('POST /api/auth/login', () => {
  test('correct admin credentials → 200 with cookies', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send(TEST_ADMIN);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user).toBeDefined();
    expect(res.headers['set-cookie']).toBeDefined();
    adminCookie = extractCookies(res);
  });

  test('correct student credentials → 200 with cookies', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send(TEST_STUDENT);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    studentCookie = extractCookies(res);
    studentAccessToken = res.body.data.accessToken;
  });

  test('unregistered email → 404 with register prompt', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nonexistent@caos.edu', password: 'SomePass@123' });
    expect(res.status).toBe(404);
    expect(res.body.message.toLowerCase()).toContain('no account');
  });

  test('wrong password → 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: TEST_STUDENT.email, password: 'WrongPass@1234' });
    expect(res.status).toBe(401);
  });

  test('invalid email format → 400', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'bad', password: 'somepassword' });
    expect(res.status).toBe(400);
  });
});

// ─── 4. Get current user (authenticated) ────────────────────────────────────
describe('GET /api/auth/me', () => {
  test('with valid cookie → 200 with user data', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Cookie', studentCookie);
    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe(TEST_STUDENT.email);
  });

  test('without cookie → 401', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});

// ─── 5. User profile ────────────────────────────────────────────────────────
describe('GET /api/users/profile', () => {
  test('authenticated → 200 with profile', async () => {
    const res = await request(app)
      .get('/api/users/profile')
      .set('Cookie', studentCookie);
    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe(TEST_STUDENT.email);
  });
});

// ─── 6. User stats ──────────────────────────────────────────────────────────
describe('GET /api/users/stats', () => {
  test('authenticated → 200 with stats object', async () => {
    const res = await request(app)
      .get('/api/users/stats')
      .set('Cookie', studentCookie);
    expect(res.status).toBe(200);
    expect(res.body.data).toBeDefined();
    expect(typeof res.body.data.totalAttempts).toBe('number');
  });
});

// ─── 7. Tax calculate ───────────────────────────────────────────────────────
describe('POST /api/tax/calculate', () => {
  test('valid input → 200 with tax breakdown', async () => {
    const res = await request(app)
      .post('/api/tax/calculate')
      .set('Cookie', studentCookie)
      .send({
        assessmentYear: 'AY_2025_26',
        regime: 'NEW',
        age: 30,
        salary: {
          annualCTC: 1200000,
          basicSalary: 600000,
          hra: 0,
          specialAllowance: 0,
          bonus: 0,
          lta: 0,
          employerNPS: 0,
          epfContribution: 0,
          professionalTax: 2400,
          tdsDeducted: 0,
          rentPaid: 0,
          isMetroCity: false,
        },
      });
    expect(res.status).toBe(200);
    expect(res.body.data).toBeDefined();
    expect(typeof res.body.data.totalTaxLiability).toBe('number');
  });

  test('missing required fields → 400', async () => {
    const res = await request(app)
      .post('/api/tax/calculate')
      .set('Cookie', studentCookie)
      .send({ regime: 'NEW' });
    expect(res.status).toBe(400);
  });
});

// ─── 8. Practice cases list ─────────────────────────────────────────────────
describe('GET /api/practice-cases', () => {
  test('returns list of practice cases', async () => {
    const res = await request(app)
      .get('/api/practice-cases')
      .set('Cookie', studentCookie);
    expect(res.status).toBe(200);
    expect(res.body.data).toBeDefined();
  });
});

// ─── 9. Leaderboard ────────────────────────────────────────────────────────
describe('GET /api/leaderboard', () => {
  test('returns leaderboard data', async () => {
    const res = await request(app)
      .get('/api/leaderboard')
      .set('Cookie', studentCookie);
    expect(res.status).toBe(200);
    expect(res.body.data).toBeDefined();
  });
});

// ─── 10. Admin access control ──────────────────────────────────────────────
describe('Admin RBAC', () => {
  test('admin can access /api/admin/users', async () => {
    const res = await request(app)
      .get('/api/admin/users')
      .set('Cookie', adminCookie);
    expect(res.status).toBe(200);
  });

  test('student cannot access /api/admin/users → 403', async () => {
    const res = await request(app)
      .get('/api/admin/users')
      .set('Cookie', studentCookie);
    expect(res.status).toBe(403);
  });
});

// ─── End of tests ────────────────────────────────────────────────────────────
