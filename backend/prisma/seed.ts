import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // ─── Tax Rules ────────────────────────────────────────────────────────────
  await prisma.taxRule.upsert({
    where: { assessmentYear_regime: { assessmentYear: 'AY_2025_26', regime: 'OLD' } },
    update: {},
    create: {
      assessmentYear: 'AY_2025_26',
      regime: 'OLD',
      slabs: [
        { min: 0, max: 250000, rate: 0 },
        { min: 250001, max: 500000, rate: 5 },
        { min: 500001, max: 1000000, rate: 20 },
        { min: 1000001, max: Infinity, rate: 30 },
      ],
      surchargeRules: [
        { min: 5000000, max: 10000000, rate: 10 },
        { min: 10000001, max: 20000000, rate: 15 },
        { min: 20000001, max: 50000000, rate: 25 },
        { min: 50000001, max: Infinity, rate: 37 },
      ],
      cessRate: 4.0,
      standardDeduction: 50000,
      section80CLimit: 150000,
      section80DLimit: { self: 25000, senior: 50000, parents: 25000, seniorParents: 50000 },
      npsAdditionalLimit: 50000,
    },
  });

  await prisma.taxRule.upsert({
    where: { assessmentYear_regime: { assessmentYear: 'AY_2025_26', regime: 'NEW' } },
    update: {},
    create: {
      assessmentYear: 'AY_2025_26',
      regime: 'NEW',
      slabs: [
        { min: 0, max: 300000, rate: 0 },
        { min: 300001, max: 700000, rate: 5 },
        { min: 700001, max: 1000000, rate: 10 },
        { min: 1000001, max: 1200000, rate: 15 },
        { min: 1200001, max: 1500000, rate: 20 },
        { min: 1500001, max: Infinity, rate: 30 },
      ],
      surchargeRules: [
        { min: 5000000, max: 10000000, rate: 10 },
        { min: 10000001, max: 20000000, rate: 15 },
        { min: 20000001, max: 50000000, rate: 25 },
        { min: 50000001, max: Infinity, rate: 25 },
      ],
      cessRate: 4.0,
      standardDeduction: 75000,
      section80CLimit: 0,
      section80DLimit: { self: 0, senior: 0, parents: 0, seniorParents: 0 },
      npsAdditionalLimit: 0,
    },
  });

  await prisma.taxRule.upsert({
    where: { assessmentYear_regime: { assessmentYear: 'AY_2024_25', regime: 'OLD' } },
    update: {},
    create: {
      assessmentYear: 'AY_2024_25',
      regime: 'OLD',
      slabs: [
        { min: 0, max: 250000, rate: 0 },
        { min: 250001, max: 500000, rate: 5 },
        { min: 500001, max: 1000000, rate: 20 },
        { min: 1000001, max: Infinity, rate: 30 },
      ],
      surchargeRules: [
        { min: 5000000, max: 10000000, rate: 10 },
        { min: 10000001, max: 20000000, rate: 15 },
        { min: 20000001, max: 50000000, rate: 25 },
        { min: 50000001, max: Infinity, rate: 37 },
      ],
      cessRate: 4.0,
      standardDeduction: 50000,
      section80CLimit: 150000,
      section80DLimit: { self: 25000, senior: 50000, parents: 25000, seniorParents: 50000 },
      npsAdditionalLimit: 50000,
    },
  });

  await prisma.taxRule.upsert({
    where: { assessmentYear_regime: { assessmentYear: 'AY_2024_25', regime: 'NEW' } },
    update: {},
    create: {
      assessmentYear: 'AY_2024_25',
      regime: 'NEW',
      slabs: [
        { min: 0, max: 300000, rate: 0 },
        { min: 300001, max: 600000, rate: 5 },
        { min: 600001, max: 900000, rate: 10 },
        { min: 900001, max: 1200000, rate: 15 },
        { min: 1200001, max: 1500000, rate: 20 },
        { min: 1500001, max: Infinity, rate: 30 },
      ],
      surchargeRules: [
        { min: 5000000, max: 10000000, rate: 10 },
        { min: 10000001, max: 20000000, rate: 15 },
        { min: 20000001, max: 50000000, rate: 25 },
        { min: 50000001, max: Infinity, rate: 25 },
      ],
      cessRate: 4.0,
      standardDeduction: 50000,
      section80CLimit: 0,
      section80DLimit: { self: 0, senior: 0, parents: 0, seniorParents: 0 },
      npsAdditionalLimit: 0,
    },
  });

  // ─── Admin User ──────────────────────────────────────────────────────────
  const adminPassword = await bcrypt.hash('Admin@1234', 12);
  await prisma.user.upsert({
    where: { email: 'admin@itrportal.com' },
    update: {},
    create: {
      email: 'admin@itrportal.com',
      name: 'Admin User',
      password: adminPassword,
      role: 'ADMIN',
      xp: 9999,
      level: 10,
    },
  });

  // ─── Demo Student ────────────────────────────────────────────────────────
  const studentPassword = await bcrypt.hash('Student@1234', 12);
  await prisma.user.upsert({
    where: { email: 'student@itrportal.com' },
    update: {},
    create: {
      email: 'student@itrportal.com',
      name: 'Demo Student',
      password: studentPassword,
      role: 'STUDENT',
      xp: 250,
      level: 2,
    },
  });

  // ─── Badges ───────────────────────────────────────────────────────────────
  const badges = [
    { name: 'Tax Beginner', description: 'Completed your first practice case', icon: '🌱', xpRequired: 0, category: 'milestone' },
    { name: 'Tax Learner', description: 'Earned 500 XP points', icon: '📚', xpRequired: 500, category: 'xp' },
    { name: 'Tax Analyst', description: 'Earned 2000 XP points', icon: '🔍', xpRequired: 2000, category: 'xp' },
    { name: 'Tax Expert', description: 'Earned 5000 XP points', icon: '🏆', xpRequired: 5000, category: 'xp' },
    { name: 'Perfect Score', description: 'Scored 100% on a practice case', icon: '⭐', xpRequired: 0, category: 'achievement' },
    { name: 'Speed Filer', description: 'Completed a case in under 10 minutes', icon: '⚡', xpRequired: 0, category: 'achievement' },
    { name: 'Quiz Master', description: 'Answered 50 quiz questions correctly', icon: '🎯', xpRequired: 0, category: 'quiz' },
    { name: 'Week Warrior', description: 'Maintained a 7-day streak', icon: '🔥', xpRequired: 0, category: 'streak' },
    { name: 'Case Crusher', description: 'Completed 10 practice cases', icon: '💪', xpRequired: 0, category: 'milestone' },
    { name: 'Deduction Detective', description: 'Correctly classified 50 deductions', icon: '🕵️', xpRequired: 0, category: 'achievement' },
  ];

  for (const badge of badges) {
    await prisma.badge.upsert({
      where: { name: badge.name },
      update: {},
      create: badge,
    });
  }

  // ─── Practice Cases ───────────────────────────────────────────────────────
  await prisma.practiceCase.upsert({
    where: { id: 'case-001' },
    update: {},
    create: {
      id: 'case-001',
      title: 'Salaried Employee - Basic Filing',
      description: 'A salaried professional with standard deductions. Practice classifying salary components and claiming basic deductions.',
      difficulty: 'BEGINNER',
      assessmentYear: 'AY_2025_26',
      tags: ['salary', '80C', 'HRA', 'beginner'],
      points: 100,
      incomeData: {
        salary: {
          annualCTC: 800000,
          basicSalary: 400000,
          hra: 160000,
          specialAllowance: 120000,
          bonus: 80000,
          lta: 20000,
          employerNPS: 0,
          epfContribution: 48000,
          professionalTax: 2400,
          tdsDeducted: 45000,
          rentPaid: 120000,
          isMetroCity: true,
        },
        deductions: [
          { section: '80C', description: 'EPF Contribution', amount: 48000 },
          { section: '80C', description: 'PPF', amount: 50000 },
          { section: '80D', description: 'Health Insurance (Self)', amount: 15000 },
        ],
      },
      correctAnswers: {
        grossSalary: 780000,
        standardDeduction: 50000,
        taxableSalary: 730000,
        hraExemption: 120000,
        totalDeductions80C: 98000,
        totalDeductions80D: 15000,
        taxableIncome: { old: 517000, new: 655000 },
        taxLiability: { old: 26700, new: 32750 },
        recommendedRegime: 'OLD',
        deductionClassification: {
          'EPF Contribution': '80C',
          'PPF': '80C',
          'Health Insurance (Self)': '80D',
        },
      },
    },
  });

  await prisma.practiceCase.upsert({
    where: { id: 'case-002' },
    update: {},
    create: {
      id: 'case-002',
      title: 'High-Income Professional - Tax Optimization',
      description: 'A senior professional earning ₹12 LPA with multiple investments. Optimize tax savings across various sections.',
      difficulty: 'INTERMEDIATE',
      assessmentYear: 'AY_2025_26',
      tags: ['salary', '80C', '80D', '80CCD', 'HRA', '24b', 'intermediate'],
      points: 200,
      incomeData: {
        salary: {
          annualCTC: 1500000,
          basicSalary: 700000,
          hra: 280000,
          specialAllowance: 300000,
          bonus: 150000,
          lta: 30000,
          employerNPS: 70000,
          epfContribution: 84000,
          professionalTax: 2400,
          tdsDeducted: 180000,
          rentPaid: 240000,
          isMetroCity: true,
        },
        deductions: [
          { section: '80C', description: 'EPF Contribution', amount: 84000 },
          { section: '80C', description: 'PPF', amount: 66000 },
          { section: '80D', description: 'Health Insurance (Self & Family)', amount: 25000 },
          { section: '80CCD(1B)', description: 'NPS Additional Contribution', amount: 50000 },
          { section: '24b', description: 'Home Loan Interest', amount: 150000 },
        ],
        houseProperty: {
          type: 'SELF_OCCUPIED',
          homeLoanInterest: 150000,
          municipalTax: 0,
        },
      },
      correctAnswers: {
        grossSalary: 1464000,
        standardDeduction: 50000,
        hraExemption: 240000,
        employerNPSDeduction: 70000,
        netSalary: 1104000,
        housePropertyIncome: -150000,
        grossIncome: 954000,
        deductions80C: 150000,
        deductions80D: 25000,
        deductions80CCDb: 50000,
        taxableIncome: { old: 729000, new: 1034000 },
        taxLiability: { old: 54800, new: 73200 },
        recommendedRegime: 'OLD',
        deductionClassification: {
          'EPF Contribution': '80C',
          'PPF': '80C',
          'Health Insurance (Self & Family)': '80D',
          'NPS Additional Contribution': '80CCD(1B)',
          'Home Loan Interest': '24b',
        },
      },
    },
  });

  await prisma.practiceCase.upsert({
    where: { id: 'case-003' },
    update: {},
    create: {
      id: 'case-003',
      title: 'Capital Gains & Other Sources',
      description: 'Handle short-term and long-term capital gains from equity and debt mutual funds along with fixed deposit interest.',
      difficulty: 'ADVANCED',
      assessmentYear: 'AY_2025_26',
      tags: ['capital gains', 'STCG', 'LTCG', 'other sources', 'advanced'],
      points: 300,
      incomeData: {
        salary: {
          annualCTC: 1000000,
          basicSalary: 500000,
          hra: 0,
          specialAllowance: 400000,
          bonus: 50000,
          lta: 0,
          employerNPS: 0,
          epfContribution: 60000,
          professionalTax: 2400,
          tdsDeducted: 100000,
          rentPaid: 0,
          isMetroCity: false,
        },
        capitalGains: [
          {
            assetType: 'Equity MF',
            purchasePrice: 200000,
            salePrice: 320000,
            purchaseDate: '2022-04-01',
            saleDate: '2024-09-01',
            gain: 120000,
            type: 'LTCG',
          },
          {
            assetType: 'Debt MF',
            purchasePrice: 100000,
            salePrice: 118000,
            purchaseDate: '2024-01-01',
            saleDate: '2024-11-01',
            gain: 18000,
            type: 'STCG',
          },
        ],
        otherSources: {
          fdInterest: 35000,
          dividends: 5000,
        },
        deductions: [
          { section: '80C', description: 'EPF', amount: 60000 },
          { section: '80C', description: 'ELSS', amount: 50000 },
          { section: '80TTA', description: 'Savings Interest', amount: 10000 },
        ],
      },
      correctAnswers: {
        salaryIncome: 987600,
        ltcg: 120000,
        ltcgExemption: 100000,
        taxableLTCG: 20000,
        stcg: 18000,
        otherSourcesIncome: 40000,
        grossIncome: 1065600,
        deductions80C: 110000,
        deductions80TTA: 10000,
        taxableIncome: { old: 895600 },
        ltcgTax: 2500,
        stcgTax: 2700,
        normalTax: 93680,
        totalTax: 98880,
        recommendedRegime: 'OLD',
        deductionClassification: {
          'EPF': '80C',
          'ELSS': '80C',
          'Savings Interest': '80TTA',
        },
      },
    },
  });

  // ─── Articles ──────────────────────────────────────────────────────────────
  const articles = [
    {
      id: 'art-001',
      title: 'Introduction to Indian Income Tax',
      slug: 'intro-indian-income-tax',
      summary: 'Understand the basics of Indian Income Tax system, assessment years, and filing requirements.',
      category: 'Income Tax Basics',
      tags: ['basics', 'ITR', 'assessment year'],
      readTimeMin: 8,
      content: `# Introduction to Indian Income Tax

## What is Income Tax?
Income tax is a direct tax levied by the Government of India on the income earned by individuals and businesses in a financial year.

## Key Concepts

### Financial Year (FY) vs Assessment Year (AY)
- **Financial Year (FY)**: The year in which income is earned (April 1 to March 31)
- **Assessment Year (AY)**: The year following FY in which tax is assessed and filed
- Example: Income earned in FY 2024-25 is filed in AY 2025-26

### Who Must File ITR?
You must file if:
- Your gross income exceeds the basic exemption limit (₹2.5L for below 60, ₹3L for 60-80, ₹5L for 80+)
- You have foreign assets
- You deposited >₹1 crore in current account
- Electricity bill >₹1 lakh in a year
- You want to claim a refund

## Five Heads of Income
1. **Salary** - Employment income
2. **House Property** - Rental income or notional rent
3. **Business/Profession** - Self-employment income
4. **Capital Gains** - Profit from sale of assets
5. **Other Sources** - Interest, dividends, lottery

## Tax Regimes
India has two tax regimes:
- **Old Regime**: Higher tax rates but allows deductions (80C, 80D, HRA, etc.)
- **New Regime**: Lower tax rates but most deductions not allowed

Choose the regime that minimizes your tax liability.`,
    },
    {
      id: 'art-002',
      title: 'Section 80C - Complete Guide',
      slug: 'section-80c-guide',
      summary: 'Everything you need to know about Section 80C deductions up to ₹1.5 lakh.',
      category: '80C',
      tags: ['80C', 'deductions', 'PPF', 'ELSS', 'EPF'],
      readTimeMin: 10,
      content: `# Section 80C - Complete Guide

## Overview
Section 80C is the most popular tax-saving section. It allows deductions up to **₹1,50,000** per financial year.

## Eligible Investments & Payments

### Investments
| Investment | Lock-in | Returns |
|-----------|---------|---------|
| PPF (Public Provident Fund) | 15 years | ~7.1% (tax-free) |
| ELSS (Equity Linked Savings Scheme) | 3 years | Market-linked |
| NSC (National Savings Certificate) | 5 years | ~7.7% |
| Tax Saving FD | 5 years | ~6-7% |
| NPS Tier-I | Till 60 | Market-linked |
| ULIP | 5 years | Market-linked |

### Payments
- **EPF**: Employee Provident Fund contribution (12% of basic)
- **Home Loan Principal**: Repayment of housing loan principal
- **Tuition Fees**: For up to 2 children
- **Life Insurance Premium**: LIC or other policies
- **SCSS**: Senior Citizens Savings Scheme

## Key Points
- Maximum limit: **₹1,50,000**
- Both investment AND payment qualify
- EPF contribution is automatically included
- Not available under New Tax Regime

## Example
- EPF: ₹84,000
- PPF: ₹66,000
- Total: ₹1,50,000 ✅ (fully utilized)`,
    },
    {
      id: 'art-003',
      title: 'Section 80D - Health Insurance Deductions',
      slug: 'section-80d-health-insurance',
      summary: 'Learn how to claim deductions for health insurance premiums under Section 80D.',
      category: '80D',
      tags: ['80D', 'health insurance', 'mediclaim'],
      readTimeMin: 6,
      content: `# Section 80D - Health Insurance Deductions

## Overview
Section 80D provides deductions for health insurance premiums paid for yourself, spouse, children, and parents.

## Deduction Limits

| Category | Below 60 years | Senior Citizen (60+) |
|----------|---------------|---------------------|
| Self, Spouse & Children | ₹25,000 | ₹50,000 |
| Parents | ₹25,000 | ₹50,000 |
| **Maximum Total** | **₹50,000** | **₹1,00,000** |

## What's Covered?
- Health insurance premium (Mediclaim)
- Critical illness riders
- Preventive health check-up: up to ₹5,000 (within overall limit)
- Central Government Health Scheme (CGHS) contribution

## What's NOT Covered?
- Life insurance premium (that's 80C)
- Cash payments (must be by cheque/online)
- Group health insurance paid by employer

## Example
- Self & family premium (below 60): ₹20,000
- Parents premium (both senior citizens): ₹40,000
- Total 80D deduction: ₹60,000 ✅

## Common Mistake
❌ Claiming health insurance under 80C
✅ Always claim health insurance under **Section 80D**`,
    },
    {
      id: 'art-004',
      title: 'HRA Exemption Calculation',
      slug: 'hra-exemption-calculation',
      summary: 'Master HRA exemption calculation with formulas and examples.',
      category: 'HRA',
      tags: ['HRA', 'salary', 'exemption', 'metro'],
      readTimeMin: 7,
      content: `# HRA Exemption Calculation

## What is HRA?
House Rent Allowance (HRA) is a component of salary given to meet rental expenses. Part of it is tax-exempt.

## Exemption Formula
HRA exemption = **Minimum of**:
1. Actual HRA received
2. 50% of basic salary (metro) or 40% (non-metro)
3. Actual rent paid - 10% of basic salary

**Metro cities**: Delhi, Mumbai, Kolkata, Chennai

## Example Calculation
- Basic Salary: ₹5,00,000/year
- HRA Received: ₹2,00,000/year
- Actual Rent Paid: ₹1,80,000/year
- City: Mumbai (Metro)

| Condition | Amount |
|-----------|--------|
| Actual HRA | ₹2,00,000 |
| 50% of Basic | ₹2,50,000 |
| Rent - 10% Basic | ₹1,30,000 |
| **Exemption (Minimum)** | **₹1,30,000** |

## Taxable HRA
₹2,00,000 - ₹1,30,000 = ₹70,000 (taxable)

## Important Notes
- Must actually pay rent (not to spouse)
- Rent > ₹1 lakh/year: PAN of landlord required
- Working from home doesn't affect HRA if you pay rent
- Not available under New Tax Regime`,
    },
    {
      id: 'art-005',
      title: 'Capital Gains Tax in India',
      slug: 'capital-gains-tax-india',
      summary: 'Understand STCG and LTCG on different asset types with current tax rates.',
      category: 'Capital Gains',
      tags: ['capital gains', 'STCG', 'LTCG', 'equity', 'mutual funds'],
      readTimeMin: 12,
      content: `# Capital Gains Tax in India

## What are Capital Gains?
Profit from selling capital assets (shares, property, mutual funds, gold) is called capital gain.

## Types of Capital Gains

### Short-Term Capital Gains (STCG)
Holding period is SHORT:
- Listed equity/MF: **< 12 months**
- Unlisted shares/property: **< 24 months**
- Debt MF: **< 36 months**

### Long-Term Capital Gains (LTCG)
Holding period is LONG (beyond above thresholds)

## Tax Rates (AY 2025-26)

| Asset Type | STCG Rate | LTCG Rate | LTCG Exemption |
|-----------|-----------|-----------|----------------|
| Listed Equity/Equity MF | 20% (Section 111A) | 12.5% (Section 112A) | ₹1.25 lakh/year |
| Debt MF | Slab rate | Slab rate | None |
| Property | Slab rate | 20% with indexation | ₹2.5 lakh (with exemptions) |
| Gold | Slab rate | 20% with indexation | None |

## LTCG Exemption Sections
- **Section 54**: Sell residential property → buy another property
- **Section 54EC**: Invest in NHAI/REC bonds (up to ₹50L)
- **Section 54F**: Sell any asset → buy residential property

## Indexation
Indexation adjusts purchase price for inflation using Cost Inflation Index (CII), reducing taxable gains on property and gold (under old provisions).

## Example
Equity MF purchased for ₹2,00,000 sold for ₹3,50,000 after 18 months:
- LTCG = ₹1,50,000
- Exempt: ₹1,25,000
- Taxable LTCG: ₹25,000
- Tax = ₹25,000 × 12.5% = **₹3,125**`,
    },
    {
      id: 'art-006',
      title: 'NPS - National Pension System Tax Benefits',
      slug: 'nps-tax-benefits',
      summary: 'Maximize tax savings through NPS with additional ₹50,000 deduction under 80CCD(1B).',
      category: 'NPS',
      tags: ['NPS', '80CCD', 'pension', 'retirement'],
      readTimeMin: 8,
      content: `# NPS - National Pension System Tax Benefits

## Overview
NPS is a government-backed pension scheme that offers tax benefits under multiple sections.

## Tax Benefits

### Section 80CCD(1) - Employee/Self Contribution
- Part of Section 80C limit (₹1.5 lakh total)
- Up to 10% of basic salary for employed
- Up to 20% of gross income for self-employed

### Section 80CCD(1B) - Additional Contribution
- **EXTRA ₹50,000 deduction** OVER AND ABOVE 80C limit
- Available under OLD regime only
- Maximum: ₹50,000 per year

### Section 80CCD(2) - Employer Contribution
- Employer's contribution to NPS (up to 10% of basic+DA)
- Available even under NEW regime
- No upper cap specified but practical cap applies

## Total NPS Tax Benefit
Old Regime: Up to **₹2,00,000** (₹1.5L + ₹50K additional)

## Example
| Section | Amount |
|---------|--------|
| 80C (EPF + PPF) | ₹1,50,000 |
| 80CCD(1B) NPS Extra | ₹50,000 |
| **Total Deduction** | **₹2,00,000** |

## Common Mistake
❌ Claiming NPS additional contribution under 80C
✅ Claim under **Section 80CCD(1B)** for extra ₹50,000

## Withdrawal Rules
- 60% lump sum at age 60 (tax-free)
- 40% must be used to buy annuity (taxable as income)`,
    },
    {
      id: 'art-007',
      title: 'Section 24(b) - Home Loan Interest Deduction',
      slug: 'section-24b-home-loan',
      summary: 'Claim up to ₹2 lakh deduction on home loan interest under Section 24(b).',
      category: 'House Property',
      tags: ['24b', 'home loan', 'interest', 'house property'],
      readTimeMin: 7,
      content: `# Section 24(b) - Home Loan Interest Deduction

## Overview
Section 24(b) allows deduction of home loan interest under the head "Income from House Property."

## Deduction Limits

| Property Type | Limit |
|--------------|-------|
| Self-Occupied | ₹2,00,000/year |
| Let-Out | Actual interest (no cap) |
| Under Construction | Nil (pre-construction interest in 5 installments after possession) |

## Self-Occupied Property
- Maximum deduction: **₹2,00,000**
- If loan taken before April 1, 1999: Only ₹30,000
- Property must be acquired/constructed within 5 years of loan

## Let-Out Property
- Deduct actual interest paid
- Also deduct: Municipal taxes + 30% standard deduction
- Net rental income = Gross rent - Municipal tax - 30% SD - Interest
- Loss from let-out can be set off against other heads (up to ₹2L)

## Example - Self-Occupied
- Home Loan Interest: ₹2,40,000
- Deduction u/s 24(b): **₹2,00,000** (capped)
- Set-off against salary income: -₹2,00,000

## Common Mistake
❌ Claiming home loan interest under Section 80C
✅ Section 80C covers **principal repayment** only
✅ Section **24(b)** covers **interest** payment

## Pre-construction Interest
Interest paid during construction = Total/5 = deducted from year of possession`,
    },
    {
      id: 'art-008',
      title: 'Old Regime vs New Regime - Which is Better?',
      slug: 'old-vs-new-regime',
      summary: 'Comprehensive comparison of Old and New Tax Regimes to help you choose the right one.',
      category: 'Tax Planning',
      tags: ['old regime', 'new regime', 'comparison', 'tax planning'],
      readTimeMin: 10,
      content: `# Old Regime vs New Regime - Which is Better?

## Quick Comparison

| Feature | Old Regime | New Regime |
|---------|-----------|-----------|
| Tax Rates | Higher | Lower |
| Standard Deduction | ₹50,000 | ₹75,000 |
| Section 80C | ✅ ₹1.5L | ❌ |
| Section 80D | ✅ | ❌ |
| HRA Exemption | ✅ | ❌ |
| NPS 80CCD(1B) | ✅ ₹50K | ❌ |
| Home Loan Interest | ✅ ₹2L | ❌ |
| LTA | ✅ | ❌ |

## Tax Slabs Comparison (AY 2025-26)

### Old Regime
| Income | Rate |
|--------|------|
| Up to ₹2.5L | 0% |
| ₹2.5L - ₹5L | 5% |
| ₹5L - ₹10L | 20% |
| Above ₹10L | 30% |

### New Regime
| Income | Rate |
|--------|------|
| Up to ₹3L | 0% |
| ₹3L - ₹7L | 5% |
| ₹7L - ₹10L | 10% |
| ₹10L - ₹12L | 15% |
| ₹12L - ₹15L | 20% |
| Above ₹15L | 30% |

## When to Choose Old Regime?
- You have investments ≥ ₹2.5L (80C + 80D + HRA etc.)
- You pay home loan with significant interest
- Income < ₹10 LPA with good deductions

## When to Choose New Regime?
- You have minimal investments/deductions
- Income > ₹15 LPA (lower rates at top)
- Simpler filing without proof submission

## Break-even Point
Generally, if your deductions exceed **₹3-3.5 lakh**, Old Regime is better.
Below that, New Regime saves more tax.

## Rebate u/s 87A
- Old Regime: Full tax rebate if income ≤ ₹5L
- New Regime: Full tax rebate if income ≤ ₹7L`,
    },
  ];

  for (const article of articles) {
    await prisma.article.upsert({
      where: { slug: article.slug },
      update: {},
      create: { ...article, id: article.id },
    });
  }

  // ─── Quiz Questions ────────────────────────────────────────────────────────
  const quizQuestions = [
    {
      question: 'Under which section can you claim deduction for PPF investment?',
      options: ['Section 80D', 'Section 80C', 'Section 80CCD(1B)', 'Section 24(b)'],
      correctAnswer: 1,
      explanation: 'PPF (Public Provident Fund) investment qualifies for deduction under Section 80C, which has an overall limit of ₹1.5 lakh.',
      category: '80C',
      difficulty: 'BEGINNER' as const,
      points: 10,
    },
    {
      question: 'What is the maximum deduction allowed under Section 80C?',
      options: ['₹1,00,000', '₹1,50,000', '₹2,00,000', '₹2,50,000'],
      correctAnswer: 1,
      explanation: 'Section 80C allows a maximum deduction of ₹1,50,000 (₹1.5 lakh) per financial year.',
      category: '80C',
      difficulty: 'BEGINNER' as const,
      points: 10,
    },
    {
      question: 'Health Insurance premium is claimed under which section?',
      options: ['Section 80C', 'Section 80CCD', 'Section 80D', 'Section 24(b)'],
      correctAnswer: 2,
      explanation: 'Health insurance premiums are deductible under Section 80D, not 80C. The limit is ₹25,000 for self/family and ₹25,000 for parents.',
      category: '80D',
      difficulty: 'BEGINNER' as const,
      points: 10,
    },
    {
      question: 'What additional deduction does Section 80CCD(1B) provide for NPS?',
      options: ['₹25,000', '₹50,000', '₹75,000', '₹1,00,000'],
      correctAnswer: 1,
      explanation: 'Section 80CCD(1B) provides an additional deduction of ₹50,000 for NPS contributions, over and above the ₹1.5 lakh 80C limit.',
      category: 'NPS',
      difficulty: 'INTERMEDIATE' as const,
      points: 15,
    },
    {
      question: 'Home loan interest deduction falls under which section?',
      options: ['Section 80C', 'Section 80EE', 'Section 24(b)', 'Section 80EEA'],
      correctAnswer: 2,
      explanation: 'Home loan interest is deductible under Section 24(b) under the head "Income from House Property". The limit is ₹2 lakh for self-occupied property.',
      category: 'House Property',
      difficulty: 'BEGINNER' as const,
      points: 10,
    },
    {
      question: 'What is the holding period for equity mutual funds to qualify as Long-Term Capital Gains?',
      options: ['6 months', '12 months', '24 months', '36 months'],
      correctAnswer: 1,
      explanation: 'For listed equity and equity mutual funds, the holding period must exceed 12 months for gains to qualify as Long-Term Capital Gains (LTCG).',
      category: 'Capital Gains',
      difficulty: 'INTERMEDIATE' as const,
      points: 15,
    },
    {
      question: 'Under the New Tax Regime (AY 2025-26), what is the tax rate for income between ₹7L to ₹10L?',
      options: ['5%', '10%', '15%', '20%'],
      correctAnswer: 1,
      explanation: 'Under the New Tax Regime for AY 2025-26, income between ₹7 lakh to ₹10 lakh is taxed at 10%.',
      category: 'Tax Regimes',
      difficulty: 'INTERMEDIATE' as const,
      points: 15,
    },
    {
      question: 'What is the LTCG tax rate on equity shares and equity mutual funds (above exemption limit)?',
      options: ['10%', '12.5%', '15%', '20%'],
      correctAnswer: 1,
      explanation: 'After the Budget 2024, LTCG on equity shares and equity mutual funds is taxed at 12.5% (increased from 10%) on gains exceeding ₹1.25 lakh.',
      category: 'Capital Gains',
      difficulty: 'ADVANCED' as const,
      points: 20,
    },
    {
      question: 'HRA exemption is calculated as minimum of how many conditions?',
      options: ['Two', 'Three', 'Four', 'Five'],
      correctAnswer: 1,
      explanation: 'HRA exemption is the minimum of three: (1) Actual HRA received, (2) 50%/40% of basic salary (metro/non-metro), (3) Actual rent paid minus 10% of basic salary.',
      category: 'HRA',
      difficulty: 'INTERMEDIATE' as const,
      points: 15,
    },
    {
      question: 'Which of the following is NOT eligible for Section 80C deduction?',
      options: ['PPF contribution', 'ELSS investment', 'Health insurance premium', 'NSC investment'],
      correctAnswer: 2,
      explanation: 'Health insurance premium is NOT eligible under Section 80C. It qualifies under Section 80D. PPF, ELSS, and NSC all qualify under 80C.',
      category: '80C',
      difficulty: 'INTERMEDIATE' as const,
      points: 15,
    },
    {
      question: 'Standard deduction under New Tax Regime (AY 2025-26) is:',
      options: ['₹40,000', '₹50,000', '₹75,000', '₹1,00,000'],
      correctAnswer: 2,
      explanation: 'Budget 2024 increased the standard deduction under the New Tax Regime to ₹75,000 (from ₹50,000), effective from AY 2025-26.',
      category: 'Tax Regimes',
      difficulty: 'INTERMEDIATE' as const,
      points: 15,
    },
    {
      question: 'STCG tax rate on equity shares (Section 111A) is:',
      options: ['10%', '15%', '20%', 'Slab rate'],
      correctAnswer: 2,
      explanation: 'After Budget 2024, Short-Term Capital Gains (STCG) on equity shares and equity mutual funds under Section 111A is taxed at 20% (increased from 15%).',
      category: 'Capital Gains',
      difficulty: 'ADVANCED' as const,
      points: 20,
    },
    {
      question: 'Which section allows deduction for savings bank interest up to ₹10,000?',
      options: ['Section 80C', 'Section 80D', 'Section 80TTA', 'Section 80TTB'],
      correctAnswer: 2,
      explanation: 'Section 80TTA allows deduction up to ₹10,000 on interest from savings bank accounts for individuals below 60 years. Senior citizens get up to ₹50,000 under Section 80TTB.',
      category: 'Deductions',
      difficulty: 'INTERMEDIATE' as const,
      points: 15,
    },
    {
      question: 'What is the LTCG exemption limit for equity shares/MF in a financial year?',
      options: ['₹1,00,000', '₹1,25,000', '₹1,50,000', '₹2,00,000'],
      correctAnswer: 1,
      explanation: 'Budget 2024 increased the LTCG exemption limit for equity shares and equity mutual funds to ₹1.25 lakh per financial year (from ₹1 lakh).',
      category: 'Capital Gains',
      difficulty: 'ADVANCED' as const,
      points: 20,
    },
    {
      question: 'What is the 4% Health and Education Cess calculated on?',
      options: ['Total income', 'Taxable income', 'Total tax liability (including surcharge)', 'Gross income'],
      correctAnswer: 2,
      explanation: 'Health and Education Cess of 4% is calculated on the total tax liability including surcharge, not on income.',
      category: 'Tax Calculation',
      difficulty: 'INTERMEDIATE' as const,
      points: 15,
    },
  ];

  for (const q of quizQuestions) {
    await prisma.quizQuestion.create({ data: q }).catch(() => {});
  }

  console.log('✅ Database seeded successfully!');
  console.log('📧 Admin: admin@itrportal.com / Admin@1234');
  console.log('📧 Student: student@itrportal.com / Student@1234');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
