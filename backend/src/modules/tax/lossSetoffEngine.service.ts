/**
 * Indian Income Tax — Loss Setoff & Carry Forward Engine
 * Implements CYLA (current year adjustment) and BFLA (brought forward loss adjustment)
 * rules as per Income Tax Act, 1961.
 *
 * Loss Setoff Rules (Intra-head and Inter-head):
 *
 * ┌──────────────────────┬──────────────────────────────────────────────────┐
 * │ Loss Type            │ Can be set off against                           │
 * ├──────────────────────┼──────────────────────────────────────────────────┤
 * │ House Property       │ Any head except salary                           │
 * │ (max -2L self-occ.)  │ (intra-head first, then inter-head)              │
 * ├──────────────────────┼──────────────────────────────────────────────────┤
 * │ Speculative Business │ Speculative business income only                 │
 * ├──────────────────────┼──────────────────────────────────────────────────┤
 * │ Non-speculative Bus. │ Any head except salary & speculative             │
 * ├──────────────────────┼──────────────────────────────────────────────────┤
 * │ Capital Gains (STCG) │ STCG only (same head)                            │
 * ├──────────────────────┼──────────────────────────────────────────────────┤
 * │ Capital Gains (LTCG) │ LTCG only (same head)                            │
 * ├──────────────────────┼──────────────────────────────────────────────────┤
 * │ Other Sources        │ Any head except salary & capital gains           │
 * └──────────────────────┴──────────────────────────────────────────────────┘
 *
 * Carry Forward Periods:
 * - House Property Loss: 8 assessment years (§71B)
 * - Non-speculative Business Loss: 8 years (§72)
 * - Speculative Business Loss: 4 years (§73)
 * - Short-term Capital Loss: 8 years (§74)
 * - Long-term Capital Loss: 8 years (§74)
 * - Other Sources Loss: Cannot be carried forward
 *
 * References:
 * - Sections 70, 71, 71B, 72, 73, 74, 79 of Income Tax Act, 1961
 */

import type { LossCarryForward } from '../../types';

export interface IncomeHeads {
  salary: number;
  houseProperty: number;
  business: number;
  speculativeBusiness: number;
  stcg: number;
  ltcg: number;
  otherSources: number;
}

export interface SetoffResult {
  adjustedIncomes: IncomeHeads;
  totalLossSetOff: number;
  lossesCarriedForward: LossCarryForward;
  setoffDetails: Array<{
    fromHead: string;
    toHead: string;
    amount: number;
    type: 'INTRA_HEAD' | 'INTER_HEAD';
  }>;
}

/**
 * Apply loss setoff rules (CYLA + BFLA)
 * @param currentYearIncomes - Current year income from each head
 * @param broughtForwardLosses - Losses brought forward from previous years
 * @returns Adjusted incomes, total loss set off, and losses carried forward
 */
export function applyLossSetoff(
  currentYearIncomes: IncomeHeads,
  broughtForwardLosses: LossCarryForward,
): SetoffResult {
  const incomes = { ...currentYearIncomes };
  const bfl = { ...broughtForwardLosses };
  const setoffDetails: Array<{ fromHead: string; toHead: string; amount: number; type: 'INTRA_HEAD' | 'INTER_HEAD' }> = [];
  let totalLossSetOff = 0;

  // Helper to set off a loss against an income head
  const setOff = (
    lossAmount: number,
    lossHead: string,
    incomeKey: keyof IncomeHeads,
    incomeLabel: string,
    type: 'INTRA_HEAD' | 'INTER_HEAD',
  ): number => {
    if (lossAmount <= 0 || incomes[incomeKey] <= 0) return lossAmount;
    const setOffAmount = Math.min(lossAmount, incomes[incomeKey]);
    incomes[incomeKey] -= setOffAmount;
    setoffDetails.push({ fromHead: lossHead, toHead: incomeLabel, amount: setOffAmount, type });
    totalLossSetOff += setOffAmount;
    return lossAmount - setOffAmount;
  };

  // ── Step 1: Intra-head setoff (within same head) ──

  // Speculative business loss → speculative business income
  if (incomes.speculativeBusiness < 0) {
    // Already negative, no positive speculative income to set off
  }

  // ── Step 2: Brought Forward Loss Setoff (BFLA) ──
  // Order: House property loss → Business loss → STCG loss → LTCG loss

  // BFL: House Property Loss (can set off against any head except salary)
  if (bfl.housePropertyLoss > 0) {
    bfl.housePropertyLoss = setOff(bfl.housePropertyLoss, 'BFL: House Property', 'houseProperty', 'House Property', 'INTER_HEAD');
    bfl.housePropertyLoss = setOff(bfl.housePropertyLoss, 'BFL: House Property', 'business', 'Business', 'INTER_HEAD');
    bfl.housePropertyLoss = setOff(bfl.housePropertyLoss, 'BFL: House Property', 'speculativeBusiness', 'Speculative Business', 'INTER_HEAD');
    bfl.housePropertyLoss = setOff(bfl.housePropertyLoss, 'BFL: House Property', 'stcg', 'STCG', 'INTER_HEAD');
    bfl.housePropertyLoss = setOff(bfl.housePropertyLoss, 'BFL: House Property', 'ltcg', 'LTCG', 'INTER_HEAD');
    bfl.housePropertyLoss = setOff(bfl.housePropertyLoss, 'BFL: House Property', 'otherSources', 'Other Sources', 'INTER_HEAD');
  }

  // BFL: Non-speculative Business Loss (can set off against any head except salary & speculative)
  if (bfl.nonSpeculativeBusinessLoss > 0) {
    bfl.nonSpeculativeBusinessLoss = setOff(bfl.nonSpeculativeBusinessLoss, 'BFL: Business', 'business', 'Business', 'INTER_HEAD');
    bfl.nonSpeculativeBusinessLoss = setOff(bfl.nonSpeculativeBusinessLoss, 'BFL: Business', 'houseProperty', 'House Property', 'INTER_HEAD');
    bfl.nonSpeculativeBusinessLoss = setOff(bfl.nonSpeculativeBusinessLoss, 'BFL: Business', 'stcg', 'STCG', 'INTER_HEAD');
    bfl.nonSpeculativeBusinessLoss = setOff(bfl.nonSpeculativeBusinessLoss, 'BFL: Business', 'ltcg', 'LTCG', 'INTER_HEAD');
    bfl.nonSpeculativeBusinessLoss = setOff(bfl.nonSpeculativeBusinessLoss, 'BFL: Business', 'otherSources', 'Other Sources', 'INTER_HEAD');
  }

  // BFL: STCG Loss (can only set off against STCG)
  if (bfl.stcgLoss > 0) {
    bfl.stcgLoss = setOff(bfl.stcgLoss, 'BFL: STCG', 'stcg', 'STCG', 'INTRA_HEAD');
  }

  // BFL: LTCG Loss (can only set off against LTCG)
  if (bfl.ltcgLoss > 0) {
    bfl.ltcgLoss = setOff(bfl.ltcgLoss, 'BFL: LTCG', 'ltcg', 'LTCG', 'INTRA_HEAD');
  }

  // ── Step 3: Current Year Loss Setoff (CYLA) ──
  // Current year losses are set off against current year incomes

  // Current year house property loss → other heads (except salary)
  if (incomes.houseProperty < 0) {
    const hpLoss = Math.abs(incomes.houseProperty);
    incomes.houseProperty = 0;
    let remaining = hpLoss;

    remaining = setOff(remaining, 'CYLA: House Property', 'business', 'Business', 'INTER_HEAD');
    remaining = setOff(remaining, 'CYLA: House Property', 'speculativeBusiness', 'Speculative Business', 'INTER_HEAD');
    remaining = setOff(remaining, 'CYLA: House Property', 'stcg', 'STCG', 'INTER_HEAD');
    remaining = setOff(remaining, 'CYLA: House Property', 'ltcg', 'LTCG', 'INTER_HEAD');
    remaining = setOff(remaining, 'CYLA: House Property', 'otherSources', 'Other Sources', 'INTER_HEAD');

    // Unabsorbed house property loss → carry forward
    bfl.housePropertyLoss += remaining;
  }

  // Current year speculative business loss → only speculative business income
  // (already handled intra-head; remaining carries forward)
  if (incomes.speculativeBusiness < 0) {
    bfl.speculativeBusinessLoss += Math.abs(incomes.speculativeBusiness);
    incomes.speculativeBusiness = 0;
  }

  // Current year non-speculative business loss → other heads (except salary & speculative)
  if (incomes.business < 0) {
    const bizLoss = Math.abs(incomes.business);
    incomes.business = 0;
    let remaining = bizLoss;

    remaining = setOff(remaining, 'CYLA: Business', 'houseProperty', 'House Property', 'INTER_HEAD');
    remaining = setOff(remaining, 'CYLA: Business', 'stcg', 'STCG', 'INTER_HEAD');
    remaining = setOff(remaining, 'CYLA: Business', 'ltcg', 'LTCG', 'INTER_HEAD');
    remaining = setOff(remaining, 'CYLA: Business', 'otherSources', 'Other Sources', 'INTER_HEAD');

    bfl.nonSpeculativeBusinessLoss += remaining;
  }

  // Current year STCG loss → only STCG
  if (incomes.stcg < 0) {
    bfl.stcgLoss += Math.abs(incomes.stcg);
    incomes.stcg = 0;
  }

  // Current year LTCG loss → only LTCG
  if (incomes.ltcg < 0) {
    bfl.ltcgLoss += Math.abs(incomes.ltcg);
    incomes.ltcg = 0;
  }

  // Current year other sources loss → any head except salary & capital gains
  if (incomes.otherSources < 0) {
    const osLoss = Math.abs(incomes.otherSources);
    incomes.otherSources = 0;
    let remaining = osLoss;

    remaining = setOff(remaining, 'CYLA: Other Sources', 'houseProperty', 'House Property', 'INTER_HEAD');
    remaining = setOff(remaining, 'CYLA: Other Sources', 'business', 'Business', 'INTER_HEAD');
    remaining = setOff(remaining, 'CYLA: Other Sources', 'speculativeBusiness', 'Speculative Business', 'INTER_HEAD');

    // Other sources loss cannot be carried forward
    if (remaining > 0) {
      setoffDetails.push({
        fromHead: 'CYLA: Other Sources',
        toHead: 'Cannot carry forward',
        amount: remaining,
        type: 'INTER_HEAD',
      });
    }
  }

  const lossesCarriedForward: LossCarryForward = {
    housePropertyLoss: Math.round(bfl.housePropertyLoss),
    speculativeBusinessLoss: Math.round(bfl.speculativeBusinessLoss),
    nonSpeculativeBusinessLoss: Math.round(bfl.nonSpeculativeBusinessLoss),
    stcgLoss: Math.round(bfl.stcgLoss),
    ltcgLoss: Math.round(bfl.ltcgLoss),
    otherSourcesLoss: 0, // Cannot be carried forward
  };

  return {
    adjustedIncomes: incomes,
    totalLossSetOff: Math.round(totalLossSetOff),
    lossesCarriedForward,
    setoffDetails,
  };
}

/**
 * Get carry forward period for each loss type
 */
export function getCarryForwardPeriod(lossType: keyof LossCarryForward): number {
  const periods: Record<keyof LossCarryForward, number> = {
    housePropertyLoss: 8,
    speculativeBusinessLoss: 4,
    nonSpeculativeBusinessLoss: 8,
    stcgLoss: 8,
    ltcgLoss: 8,
    otherSourcesLoss: 0, // Cannot be carried forward
  };
  return periods[lossType];
}
