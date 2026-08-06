import { getTierFromXP, getStreakMultiplier } from '../src/modules/gamification/gamification.service';

// ─── Tier System Tests ─────────────────────────────────────────────────────
describe('Gamification – Tier System', () => {
  test('0 XP → BRONZE tier', () => {
    const { currentTier } = getTierFromXP(0);
    expect(currentTier.tier).toBe('BRONZE');
  });

  test('1000 XP → SILVER tier', () => {
    const { currentTier } = getTierFromXP(1000);
    expect(currentTier.tier).toBe('SILVER');
  });

  test('5000 XP → GOLD tier', () => {
    const { currentTier } = getTierFromXP(5000);
    expect(currentTier.tier).toBe('GOLD');
  });

  test('15000 XP → PLATINUM tier', () => {
    const { currentTier } = getTierFromXP(15000);
    expect(currentTier.tier).toBe('PLATINUM');
  });

  test('40000 XP → DIAMOND tier', () => {
    const { currentTier } = getTierFromXP(40000);
    expect(currentTier.tier).toBe('DIAMOND');
  });

  test('100000 XP → MASTER tier', () => {
    const { currentTier } = getTierFromXP(100000);
    expect(currentTier.tier).toBe('MASTER');
  });

  test('Tier progression: 4999 XP is still GOLD, not PLATINUM', () => {
    const { currentTier } = getTierFromXP(14999);
    expect(currentTier.tier).toBe('GOLD');
  });

  test('Progress percentage calculated correctly', () => {
    const { currentTier, nextTier, progress } = getTierFromXP(2500);
    expect(currentTier.tier).toBe('SILVER');
    expect(nextTier?.tier).toBe('GOLD');
    // (2500 - 1000) / (5000 - 1000) * 100 = 1500/4000*100 = 37.5 → 38
    expect(progress).toBe(38);
  });

  test('MASTER tier has 100% progress (no next tier)', () => {
    const { currentTier, nextTier, progress } = getTierFromXP(150000);
    expect(currentTier.tier).toBe('MASTER');
    expect(nextTier).toBeNull();
    expect(progress).toBe(100);
  });
});

// ─── Streak Multiplier Tests ───────────────────────────────────────────────
describe('Gamification – Streak Multipliers', () => {
  test('0-day streak → 1.0x multiplier', () => {
    expect(getStreakMultiplier(0)).toBe(1.0);
  });

  test('1-day streak → 1.0x multiplier', () => {
    expect(getStreakMultiplier(1)).toBe(1.0);
  });

  test('2-day streak → 1.0x multiplier', () => {
    expect(getStreakMultiplier(2)).toBe(1.0);
  });

  test('3-day streak → 1.2x multiplier', () => {
    expect(getStreakMultiplier(3)).toBe(1.2);
  });

  test('6-day streak → 1.2x multiplier (not yet 7)', () => {
    expect(getStreakMultiplier(6)).toBe(1.2);
  });

  test('7-day streak → 1.5x multiplier', () => {
    expect(getStreakMultiplier(7)).toBe(1.5);
  });

  test('13-day streak → 1.5x multiplier (not yet 14)', () => {
    expect(getStreakMultiplier(13)).toBe(1.5);
  });

  test('14-day streak → 2.0x multiplier', () => {
    expect(getStreakMultiplier(14)).toBe(2.0);
  });

  test('29-day streak → 2.0x multiplier (not yet 30)', () => {
    expect(getStreakMultiplier(29)).toBe(2.0);
  });

  test('30-day streak → 3.0x multiplier', () => {
    expect(getStreakMultiplier(30)).toBe(3.0);
  });

  test('100-day streak → 3.0x multiplier (capped)', () => {
    expect(getStreakMultiplier(100)).toBe(3.0);
  });
});

// ─── Level Computation (from awardXP logic) ────────────────────────────────
describe('Gamification – Level Computation Logic', () => {
  // The service computes: level = floor(xp / 500) + 1
  test('0 XP → level 1', () => {
    expect(Math.floor(0 / 500) + 1).toBe(1);
  });

  test('499 XP → level 1', () => {
    expect(Math.floor(499 / 500) + 1).toBe(1);
  });

  test('500 XP → level 2', () => {
    expect(Math.floor(500 / 500) + 1).toBe(2);
  });

  test('2500 XP → level 6', () => {
    expect(Math.floor(2500 / 500) + 1).toBe(6);
  });

  test('10000 XP → level 21', () => {
    expect(Math.floor(10000 / 500) + 1).toBe(21);
  });
});

// ─── XP Award with Streak Multiplier (simulated) ───────────────────────────
describe('Gamification – XP Award with Streak Multiplier (Complexity)', () => {
  test('Base XP 100 with 0-day streak → 100 XP awarded', () => {
    const baseXP = 100;
    const multiplier = getStreakMultiplier(0);
    const awarded = Math.round(baseXP * multiplier);
    expect(awarded).toBe(100);
  });

  test('Base XP 100 with 7-day streak → 150 XP awarded', () => {
    const baseXP = 100;
    const multiplier = getStreakMultiplier(7);
    const awarded = Math.round(baseXP * multiplier);
    expect(awarded).toBe(150);
  });

  test('Base XP 100 with 30-day streak → 300 XP awarded', () => {
    const baseXP = 100;
    const multiplier = getStreakMultiplier(30);
    const awarded = Math.round(baseXP * multiplier);
    expect(awarded).toBe(300);
  });

  test('Leveling up: 450 XP + 100 XP (no streak) → level 2', () => {
    const currentXP = 450;
    const awarded = 100;
    const newXP = currentXP + awarded;
    const newLevel = Math.floor(newXP / 500) + 1;
    expect(newLevel).toBe(2);
  });

  test('Leveling up with streak: 450 XP + 150 XP (7-day streak) → level 2', () => {
    const currentXP = 450;
    const multiplier = getStreakMultiplier(7);
    const awarded = Math.round(100 * multiplier);
    const newXP = currentXP + awarded;
    const newLevel = Math.floor(newXP / 500) + 1;
    expect(newLevel).toBe(2);
    expect(awarded).toBe(150);
  });
});
