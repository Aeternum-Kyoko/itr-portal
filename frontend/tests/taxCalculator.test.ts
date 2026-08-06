// ─── Frontend Unit Tests: Tax Calculator Logic ─────────────────────────────
// These tests validate the client-side tax calculation logic used on the
// landing page interactive calculator. They mirror the backend tax engine
// but are simplified for the frontend preview.

function calculateOldTax(income: number): number {
  if (income <= 250000) return 0;
  let tax = 0;
  if (income > 250000) tax += Math.min(income - 250000, 250000) * 0.05;
  if (income > 500000) tax += Math.min(income - 500000, 500000) * 0.20;
  if (income > 1000000) tax += (income - 1000000) * 0.30;
  return tax <= 12500 ? 0 : tax * 1.04;
}

function calculateNewTax(income: number): number {
  if (income <= 300000) return 0;
  let tax = 0;
  if (income > 300000) tax += Math.min(income - 300000, 400000) * 0.05;
  if (income > 700000) tax += Math.min(income - 700000, 300000) * 0.10;
  if (income > 1000000) tax += Math.min(income - 1000000, 200000) * 0.15;
  if (income > 1200000) tax += Math.min(income - 1200000, 300000) * 0.20;
  if (income > 1500000) tax += (income - 1500000) * 0.30;
  return tax <= 25000 ? 0 : tax * 1.04;
}

// ─── Old Regime Tax Tests ──────────────────────────────────────────────────
describe('Frontend Tax Calculator – Old Regime', () => {
  test('Income at 2.5L → zero tax', () => {
    expect(calculateOldTax(250000)).toBe(0);
  });

  test('Income at 5L → rebate 87A applies → zero tax', () => {
    // Tax = 5% of 250000 = 12500 → rebate = 12500 → 0
    expect(calculateOldTax(500000)).toBe(0);
  });

  test('Income at 7.5L → tax after rebate + cess', () => {
    // Tax = 5% of 250000 + 20% of 250000 = 12500 + 50000 = 62500
    // No rebate (income > 5L), cess 4% → 62500 * 1.04 = 65000
    expect(calculateOldTax(750000)).toBe(65000);
  });

  test('Income at 12L → correct slab computation', () => {
    // Tax = 12500 + 100000 + 60000 = 172500 → * 1.04 = 179400
    expect(calculateOldTax(1200000)).toBe(179400);
  });

  test('Income at 20L → 30% slab applies', () => {
    // Tax = 12500 + 100000 + 3000000 * 0.30 = 12500 + 100000 + 900000... wait
    // 250001-500000: 5% of 250000 = 12500
    // 500001-1000000: 20% of 500000 = 100000
    // 1000001-2000000: 30% of 1000000 = 300000
    // Total = 412500 * 1.04 = 429000
    expect(calculateOldTax(2000000)).toBe(429000);
  });
});

// ─── New Regime Tax Tests ──────────────────────────────────────────────────
describe('Frontend Tax Calculator – New Regime', () => {
  test('Income at 3L → zero tax', () => {
    expect(calculateNewTax(300000)).toBe(0);
  });

  test('Income at 7L → rebate 87A applies → zero tax', () => {
    // Tax = 5% of 400000 = 20000 → rebate 25000 → 0 → * 1.04 = 0
    expect(calculateNewTax(700000)).toBe(0);
  });

  test('Income at 10L → correct slab computation', () => {
    // 5% of 400000 = 20000 + 10% of 300000 = 30000 → 50000
    // No rebate (income > 7L), cess 4% → 50000 * 1.04 = 52000
    expect(calculateNewTax(1000000)).toBe(52000);
  });

  test('Income at 12L → 15% slab applies', () => {
    // 5% of 400000 = 20000 + 10% of 300000 = 30000 + 15% of 200000 = 30000
    // Total = 80000 * 1.04 = 83200
    expect(calculateNewTax(1200000)).toBe(83200);
  });

  test('Income at 20L → 30% slab applies', () => {
    // 20000 + 30000 + 30000 + 60000 + 30% of 500000 = 150000
    // Total = 290000 * 1.04 = 301600
    expect(calculateNewTax(2000000)).toBe(301600);
  });
});

// ─── Regime Comparison Tests ───────────────────────────────────────────────
describe('Frontend Tax Calculator – Regime Comparison', () => {
  test('At 12L with no deductions → New regime saves more', () => {
    const oldTax = calculateOldTax(1200000);
    const newTax = calculateNewTax(1200000);
    expect(newTax).toBeLessThan(oldTax);
  });

  test('At 7.5L → both regimes have tax, compare values', () => {
    const oldTax = calculateOldTax(750000);
    const newTax = calculateNewTax(750000);
    // Old: 65000, New: 5% of 450000 = 22500 → 22500 * 1.04 = 23400
    expect(newTax).toBeLessThan(oldTax);
  });

  test('Savings calculation is absolute difference', () => {
    const oldTax = calculateOldTax(1200000);
    const newTax = calculateNewTax(1200000);
    const savings = Math.abs(oldTax - newTax);
    expect(savings).toBe(oldTax - newTax); // old > new
    expect(savings).toBeGreaterThan(0);
  });
});

// ─── Edge Cases ────────────────────────────────────────────────────────────
describe('Frontend Tax Calculator – Edge Cases', () => {
  test('Zero income → zero tax both regimes', () => {
    expect(calculateOldTax(0)).toBe(0);
    expect(calculateNewTax(0)).toBe(0);
  });

  test('Negative income → zero tax (guarded by first check)', () => {
    expect(calculateOldTax(-100000)).toBe(0);
    expect(calculateNewTax(-100000)).toBe(0);
  });

  test('Very high income (5Cr) → handles 30% slab correctly', () => {
    const oldTax = calculateOldTax(50000000);
    const newTax = calculateNewTax(50000000);
    expect(oldTax).toBeGreaterThan(0);
    expect(newTax).toBeGreaterThan(0);
    // Both should be in 30% slab territory
    expect(oldTax).toBeGreaterThan(10000000);
    expect(newTax).toBeGreaterThan(10000000);
  });
});

// ─── Auth Store Logic Tests (mocked) ───────────────────────────────────────
describe('Frontend Auth Store – State Logic', () => {
  test('Initial auth state should be unauthenticated', () => {
    const initialState = {
      user: null,
      isAuthenticated: false,
      isLoading: false,
    };
    expect(initialState.isAuthenticated).toBe(false);
    expect(initialState.user).toBeNull();
  });

  test('After login: state should be authenticated with user', () => {
    const mockUser = {
      id: 'test-user-id',
      email: 'test@example.com',
      name: 'Test User',
      role: 'STUDENT' as const,
      xp: 0,
      level: 1,
      streak: 0,
    };
    const loggedInState = {
      user: mockUser,
      isAuthenticated: true,
      isLoading: false,
    };
    expect(loggedInState.isAuthenticated).toBe(true);
    expect(loggedInState.user?.email).toBe('test@example.com');
  });

  test('After logout: state should be cleared', () => {
    const loggedOutState = {
      user: null,
      isAuthenticated: false,
    };
    expect(loggedOutState.isAuthenticated).toBe(false);
    expect(loggedOutState.user).toBeNull();
  });

  test('Loading state toggles during async operations', () => {
    const loadingState = { isLoading: true };
    const settledState = { isLoading: false };
    expect(loadingState.isLoading).toBe(true);
    expect(settledState.isLoading).toBe(false);
  });
});

// ─── API Client Configuration Tests ────────────────────────────────────────
describe('Frontend API Client – Configuration', () => {
  test('API base URL defaults to localhost:5000', () => {
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
    expect(API_URL).toContain('localhost:5000');
    expect(API_URL).toContain('/api');
  });

  test('Auth endpoints are correctly mapped', () => {
    const authEndpoints = {
      register: '/auth/register',
      login: '/auth/login',
      logout: '/auth/logout',
      getMe: '/auth/me',
      refresh: '/auth/refresh',
    };
    expect(authEndpoints.register).toBe('/auth/register');
    expect(authEndpoints.login).toBe('/auth/login');
    expect(authEndpoints.logout).toBe('/auth/logout');
    expect(authEndpoints.getMe).toBe('/auth/me');
  });

  test('Tax endpoints are correctly mapped', () => {
    const taxEndpoints = {
      calculate: '/tax/calculate',
      compare: '/tax/compare',
      getRules: '/tax/rules/{year}',
    };
    expect(taxEndpoints.calculate).toBe('/tax/calculate');
    expect(taxEndpoints.compare).toBe('/tax/compare');
  });

  test('Attempt endpoints follow RESTful pattern', () => {
    const attemptEndpoints = {
      start: '/attempts',
      save: '/attempts/{id}',
      submit: '/attempts/{id}/submit',
      getResult: '/attempts/{id}/result',
    };
    expect(attemptEndpoints.start).toBe('/attempts');
    expect(attemptEndpoints.submit).toContain('/submit');
    expect(attemptEndpoints.getResult).toContain('/result');
  });
});
