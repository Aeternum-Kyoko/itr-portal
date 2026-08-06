import { PrismaClient, HsnType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // ─── Tax Rules ────────────────────────────────────────────────────────────
  const taxRules = [
    {
      assessmentYear: 'AY_2025_26' as const,
      regime: 'OLD' as const,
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
      rebate87ALimit: 12500,
      rebate87AIncomeLimit: 500000,
    },
    {
      assessmentYear: 'AY_2025_26' as const,
      regime: 'NEW' as const,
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
      rebate87ALimit: 25000,
      rebate87AIncomeLimit: 700000,
    },
    {
      assessmentYear: 'AY_2024_25' as const,
      regime: 'OLD' as const,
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
      rebate87ALimit: 12500,
      rebate87AIncomeLimit: 500000,
    },
    {
      assessmentYear: 'AY_2024_25' as const,
      regime: 'NEW' as const,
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
      rebate87ALimit: 25000,
      rebate87AIncomeLimit: 700000,
    },
  ];

  for (const rule of taxRules) {
    await prisma.taxRule.upsert({
      where: { assessmentYear_regime: { assessmentYear: rule.assessmentYear, regime: rule.regime } },
      update: {},
      create: rule,
    });
  }

  // ─── ITR Forms ────────────────────────────────────────────────────────────
  const itrForms = [
    {
      formType: 'ITR_1' as const,
      title: 'ITR-1 (Sahaj)',
      description: 'For salaried individuals with income up to ₹50 lakh from salary, one house property, and other sources',
      applicableFor: 'Salaried individuals, pensioners with income ≤ ₹50L',
      incomeSources: ['SALARY', 'HOUSE_PROPERTY', 'OTHER_SOURCES'],
      keySchedules: ['Salary', 'House Property', 'Other Sources', 'Deductions'],
      difficulty: 'BEGINNER' as const,
    },
    {
      formType: 'ITR_2' as const,
      title: 'ITR-2',
      description: 'For individuals/HUFs with income from capital gains, multiple house properties, foreign assets',
      applicableFor: 'Individuals/HUFs with capital gains, foreign assets, income > ₹50L',
      incomeSources: ['SALARY', 'HOUSE_PROPERTY', 'CAPITAL_GAINS', 'OTHER_SOURCES'],
      keySchedules: ['Salary', 'House Property (multiple)', 'Capital Gains', 'Other Sources', 'Foreign Assets', 'Deductions'],
      difficulty: 'INTERMEDIATE' as const,
    },
    {
      formType: 'ITR_3' as const,
      title: 'ITR-3',
      description: 'For individuals/HUFs having income from business or profession',
      applicableFor: 'Business owners, professionals, partners in firms',
      incomeSources: ['SALARY', 'HOUSE_PROPERTY', 'CAPITAL_GAINS', 'BUSINESS', 'OTHER_SOURCES'],
      keySchedules: ['Business/Profession', 'Salary', 'House Property', 'Capital Gains', 'Other Sources', 'Deductions'],
      difficulty: 'ADVANCED' as const,
    },
    {
      formType: 'ITR_4' as const,
      title: 'ITR-4 (Sugam)',
      description: 'For presumptive business income under Sections 44AD/44ADA/44AE',
      applicableFor: 'Small businesses with turnover ≤ ₹2Cr, professionals with receipts ≤ ₹50L',
      incomeSources: ['SALARY', 'HOUSE_PROPERTY', 'BUSINESS', 'OTHER_SOURCES'],
      keySchedules: ['Presumptive Business (44AD/44ADA/44AE)', 'Salary', 'House Property', 'Other Sources', 'Deductions'],
      difficulty: 'INTERMEDIATE' as const,
    },
    {
      formType: 'ITR_5' as const,
      title: 'ITR-5',
      description: 'For firms, LLPs, AOPs, BOIs, and artificial juridical persons',
      applicableFor: 'Firms, LLPs, Associations, Bodies of Individuals',
      incomeSources: ['BUSINESS', 'HOUSE_PROPERTY', 'CAPITAL_GAINS', 'OTHER_SOURCES'],
      keySchedules: ['Business/Profession', 'House Property', 'Capital Gains', 'Other Sources', 'Deductions', 'Partner Details'],
      difficulty: 'ADVANCED' as const,
    },
    {
      formType: 'ITR_6' as const,
      title: 'ITR-6',
      description: 'For companies (other than companies claiming exemption under Section 11)',
      applicableFor: 'All companies except those claiming Section 11 exemption',
      incomeSources: ['BUSINESS', 'HOUSE_PROPERTY', 'CAPITAL_GAINS', 'OTHER_SOURCES'],
      keySchedules: ['Business Income', 'House Property', 'Capital Gains', 'Other Sources', 'Deductions', 'MAT Computation'],
      difficulty: 'ADVANCED' as const,
    },
    {
      formType: 'ITR_7' as const,
      title: 'ITR-7',
      description: 'For trusts, political parties, institutions claiming exemption under Section 11/12',
      applicableFor: 'Trusts, political parties, research associations, universities',
      incomeSources: ['BUSINESS', 'HOUSE_PROPERTY', 'CAPITAL_GAINS', 'OTHER_SOURCES'],
      keySchedules: ['Exempt Income', 'Business/Profession', 'House Property', 'Capital Gains', 'Other Sources', 'Application of Income'],
      difficulty: 'ADVANCED' as const,
    },
  ];

  for (const form of itrForms) {
    await prisma.itrForm.upsert({
      where: { formType: form.formType },
      update: {},
      create: form,
    });
  }

  // ─── Admin User ──────────────────────────────────────────────────────────
  const adminPassword = await bcrypt.hash('Admin@1234', 12);
  await prisma.user.upsert({
    where: { email: 'admin@caos.edu' },
    update: {},
    create: {
      email: 'admin@caos.edu',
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
    where: { email: 'student@caos.edu' },
    update: {},
    create: {
      email: 'student@caos.edu',
      name: 'Demo Student',
      password: studentPassword,
      role: 'STUDENT',
      xp: 250,
      level: 2,
    },
  });

  // ─── Badges ───────────────────────────────────────────────────────────────
  const badges = [
    { name: 'Tax Beginner', description: 'Completed your first ITR practice case', icon: '🌱', xpRequired: 0, category: 'milestone', module: 'ITR' as const },
    { name: 'Tax Learner', description: 'Earned 500 XP points', icon: '📚', xpRequired: 500, category: 'xp', module: 'BOTH' as const },
    { name: 'Tax Analyst', description: 'Earned 2000 XP points', icon: '🔍', xpRequired: 2000, category: 'xp', module: 'BOTH' as const },
    { name: 'Tax Expert', description: 'Earned 5000 XP points', icon: '🏆', xpRequired: 5000, category: 'xp', module: 'BOTH' as const },
    { name: 'Perfect Score', description: 'Scored 100% on a practice case', icon: '⭐', xpRequired: 0, category: 'achievement', module: 'BOTH' as const },
    { name: 'Speed Filer', description: 'Completed a case in under 10 minutes', icon: '⚡', xpRequired: 0, category: 'achievement', module: 'BOTH' as const },
    { name: 'Quiz Master', description: 'Answered 50 quiz questions correctly', icon: '🎯', xpRequired: 0, category: 'quiz', module: 'BOTH' as const },
    { name: 'Week Warrior', description: 'Maintained a 7-day streak', icon: '🔥', xpRequired: 0, category: 'streak', module: 'BOTH' as const },
    { name: 'Case Crusher', description: 'Completed 10 practice cases', icon: '💪', xpRequired: 0, category: 'milestone', module: 'BOTH' as const },
    { name: 'Deduction Detective', description: 'Correctly classified 50 deductions', icon: '🕵️', xpRequired: 0, category: 'achievement', module: 'ITR' as const },
    { name: 'GST Beginner', description: 'Completed your first GST practice case', icon: '📊', xpRequired: 0, category: 'milestone', module: 'GST' as const },
    { name: 'GST Expert', description: 'Completed 10 GST practice cases', icon: '🏭', xpRequired: 0, category: 'milestone', module: 'GST' as const },
    { name: 'Dual Filer', description: 'Completed 5 ITR and 5 GST cases', icon: '🔀', xpRequired: 0, category: 'achievement', module: 'BOTH' as const },
  ];

  for (const badge of badges) {
    await prisma.badge.upsert({
      where: { name: badge.name },
      update: {},
      create: badge,
    });
  }

  // ─── ITR Practice Cases ───────────────────────────────────────────────────
  await prisma.practiceCase.upsert({
    where: { id: 'case-001' },
    update: {},
    create: {
      id: 'case-001',
      title: 'Salaried Employee - Basic ITR-1 Filing',
      description: 'A salaried professional with standard deductions. Practice classifying salary components and claiming basic deductions. File using ITR-1 (Sahaj).',
      category: 'ITR',
      difficulty: 'BEGINNER',
      assessmentYear: 'AY_2025_26',
      tags: ['salary', '80C', 'HRA', 'ITR-1', 'beginner'],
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
      title: 'High-Income Professional - Tax Optimization (ITR-1)',
      description: 'A senior professional earning ₹15 LPA with multiple investments. Optimize tax savings across various sections. File using ITR-1.',
      category: 'ITR',
      difficulty: 'INTERMEDIATE',
      assessmentYear: 'AY_2025_26',
      tags: ['salary', '80C', '80D', '80CCD', 'HRA', '24b', 'ITR-1', 'intermediate'],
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
      title: 'Capital Gains & Other Sources (ITR-2)',
      description: 'Handle short-term and long-term capital gains from equity and debt mutual funds along with fixed deposit interest. File using ITR-2.',
      category: 'ITR',
      difficulty: 'ADVANCED',
      assessmentYear: 'AY_2025_26',
      tags: ['capital gains', 'STCG', 'LTCG', 'other sources', 'ITR-2', 'advanced'],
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
        ltcgExemption: 125000,
        taxableLTCG: 0,
        stcg: 18000,
        otherSourcesIncome: 40000,
        grossIncome: 1065600,
        deductions80C: 110000,
        deductions80TTA: 10000,
        taxableIncome: { old: 895600 },
        ltcgTax: 0,
        stcgTax: 3600,
        normalTax: 93680,
        totalTax: 97280,
        recommendedRegime: 'OLD',
        deductionClassification: {
          'EPF': '80C',
          'ELSS': '80C',
          'Savings Interest': '80TTA',
        },
      },
    },
  });

  await prisma.practiceCase.upsert({
    where: { id: 'case-004' },
    update: {},
    create: {
      id: 'case-004',
      title: 'Presumptive Business - ITR-4 Filing',
      description: 'A small business owner with turnover of ₹1.2 Cr opting for presumptive taxation under Section 44AD. File using ITR-4 (Sugam).',
      category: 'ITR',
      difficulty: 'INTERMEDIATE',
      assessmentYear: 'AY_2025_26',
      tags: ['business', '44AD', 'presumptive', 'ITR-4', 'intermediate'],
      points: 200,
      incomeData: {
        business: {
          turnover: 12000000,
          isDigitalPayment: true,
          section: '44AD',
        },
        salary: {
          annualCTC: 0,
          basicSalary: 0,
          hra: 0,
          specialAllowance: 0,
          bonus: 0,
          lta: 0,
          employerNPS: 0,
          epfContribution: 0,
          professionalTax: 0,
          tdsDeducted: 0,
          rentPaid: 0,
          isMetroCity: false,
        },
        deductions: [
          { section: '80C', description: 'PPF', amount: 80000 },
          { section: '80D', description: 'Health Insurance', amount: 20000 },
        ],
      },
      correctAnswers: {
        presumptiveIncome: 720000,
        presumptiveRate: 0.06,
        grossIncome: 720000,
        deductions80C: 80000,
        deductions80D: 20000,
        taxableIncome: { old: 590000, new: 645000 },
        taxLiability: { old: 34000, new: 17250 },
        recommendedRegime: 'NEW',
        deductionClassification: {
          'PPF': '80C',
          'Health Insurance': '80D',
        },
      },
    },
  });

  // ─── GST Practice Cases ───────────────────────────────────────────────────
  await prisma.gstPracticeCase.upsert({
    where: { id: 'gst-case-001' },
    update: {},
    create: {
      id: 'gst-case-001',
      title: 'GSTR-1 Filing - Retail Business (Intra-state)',
      description: 'A retail business selling goods within the same state. Practice filing GSTR-1 with B2B and B2C supplies, HSN codes, and tax calculation.',
      returnType: 'GSTR_1',
      difficulty: 'BEGINNER',
      financialYear: '2024-25',
      gstin: '27ABCDE1234F1Z5',
      businessName: 'Sharma Trading Co.',
      businessType: 'Regular',
      isInterState: false,
      tags: ['GSTR-1', 'retail', 'intra-state', 'B2B', 'B2C', 'beginner'],
      points: 100,
      caseData: {
        outwardSupplies: [
          { invoiceNumber: 'INV-001', invoiceDate: '2024-04-05', recipientName: 'ABC Corp', recipientGstin: '27XYZAB5678C1Z2', supplyType: 'B2B', isInterState: false, taxableValue: 50000, cgstRate: 9, sgstRate: 9, igstRate: 0, cessRate: 0, hsnCode: '8471', description: 'Laptops', quantity: 5, unit: 'NOS' },
          { invoiceNumber: 'INV-002', invoiceDate: '2024-04-10', recipientName: 'Walk-in Customer', supplyType: 'B2C', isInterState: false, taxableValue: 15000, cgstRate: 9, sgstRate: 9, igstRate: 0, cessRate: 0, hsnCode: '8517', description: 'Mobile Phone', quantity: 1, unit: 'NOS' },
          { invoiceNumber: 'INV-003', invoiceDate: '2024-04-15', recipientName: 'XYZ Ltd', recipientGstin: '27PQRST9012D1Z3', supplyType: 'B2B', isInterState: false, taxableValue: 80000, cgstRate: 9, sgstRate: 9, igstRate: 0, cessRate: 0, hsnCode: '8471', description: 'Computers', quantity: 8, unit: 'NOS' },
        ],
      },
      correctAnswers: {
        outwardSupplies: [
          { invoiceNumber: 'INV-001', invoiceDate: '2024-04-05', recipientName: 'ABC Corp', recipientGstin: '27XYZAB5678C1Z2', supplyType: 'B2B', isInterState: false, taxableValue: 50000, cgstRate: 9, sgstRate: 9, igstRate: 0, cessRate: 0, hsnCode: '8471', description: 'Laptops', quantity: 5, unit: 'NOS' },
          { invoiceNumber: 'INV-002', invoiceDate: '2024-04-10', recipientName: 'Walk-in Customer', supplyType: 'B2C', isInterState: false, taxableValue: 15000, cgstRate: 9, sgstRate: 9, igstRate: 0, cessRate: 0, hsnCode: '8517', description: 'Mobile Phone', quantity: 1, unit: 'NOS' },
          { invoiceNumber: 'INV-003', invoiceDate: '2024-04-15', recipientName: 'XYZ Ltd', recipientGstin: '27PQRST9012D1Z3', supplyType: 'B2B', isInterState: false, taxableValue: 80000, cgstRate: 9, sgstRate: 9, igstRate: 0, cessRate: 0, hsnCode: '8471', description: 'Computers', quantity: 8, unit: 'NOS' },
        ],
        taxLiability: { totalTaxableValue: 145000, totalCgst: 13050, totalSgst: 13050, totalIgst: 0, totalCess: 0, totalTax: 26100 },
        itcClaimed: { cgstCredit: 0, sgstCredit: 0, igstCredit: 0, cessCredit: 0, itcAvailable: 0, itcUtilized: 0, itcReversed: 0, itcCarriedForward: 0 },
        taxPaid: { cgstPaid: 13050, sgstPaid: 13050, igstPaid: 0, cessPaid: 0, totalPaid: 26100, tdsDeducted: 0, netTaxPayable: 26100 },
        itcReconciliation: { totalItcAvailable: 0, totalItcClaimed: 0, reversedItc: 0 },
      },
    },
  });

  await prisma.gstPracticeCase.upsert({
    where: { id: 'gst-case-002' },
    update: {},
    create: {
      id: 'gst-case-002',
      title: 'GSTR-3B Filing - IT Services Company (Inter-state)',
      description: 'An IT services company providing services across states. Practice GSTR-3B with ITC utilization, inter-state IGST, and tax payment calculation.',
      returnType: 'GSTR_3B',
      difficulty: 'INTERMEDIATE',
      financialYear: '2024-25',
      gstin: '29ABCDE5678G1Z9',
      businessName: 'Tech Solutions Pvt Ltd',
      businessType: 'Regular',
      isInterState: true,
      tags: ['GSTR-3B', 'IT services', 'inter-state', 'IGST', 'ITC', 'intermediate'],
      points: 200,
      caseData: {
        outwardSupplies: [
          { invoiceNumber: 'INV-101', invoiceDate: '2024-04-03', recipientName: 'Delhi Corp', recipientGstin: '07XYZAB1234C1Z5', supplyType: 'B2B', isInterState: true, taxableValue: 200000, cgstRate: 0, sgstRate: 0, igstRate: 18, cessRate: 0, hsnCode: '9983', description: 'IT Consulting Services', quantity: 1, unit: 'NOS' },
          { invoiceNumber: 'INV-102', invoiceDate: '2024-04-08', recipientName: 'Mumbai Ltd', recipientGstin: '27PQRST5678D1Z2', supplyType: 'B2B', isInterState: true, taxableValue: 150000, cgstRate: 0, sgstRate: 0, igstRate: 18, cessRate: 0, hsnCode: '9983', description: 'Software Development', quantity: 1, unit: 'NOS' },
        ],
        inwardSupplies: [
          { invoiceNumber: 'PUR-001', invoiceDate: '2024-04-02', supplierName: 'Office Supplies Co', supplierGstin: '29FGHIJ9012K1Z7', isInterState: false, taxableValue: 50000, cgstRate: 9, sgstRate: 9, igstRate: 0, cessRate: 0, hsnCode: '8471', description: 'Office Computers', isReverseCharge: false, itcEligible: true },
          { invoiceNumber: 'PUR-002', invoiceDate: '2024-04-05', supplierName: 'Cloud Services', supplierGstin: '07LMNOP3456Q1Z4', isInterState: true, taxableValue: 30000, cgstRate: 0, sgstRate: 0, igstRate: 18, cessRate: 0, hsnCode: '9983', description: 'Cloud Hosting', isReverseCharge: false, itcEligible: true },
        ],
        itcOpening: { cgstCredit: 5000, sgstCredit: 5000, igstCredit: 10000, cessCredit: 0, itcAvailable: 20000, itcUtilized: 0, itcReversed: 0, itcCarriedForward: 20000 },
      },
      correctAnswers: {
        outwardSupplies: [
          { invoiceNumber: 'INV-101', invoiceDate: '2024-04-03', recipientName: 'Delhi Corp', recipientGstin: '07XYZAB1234C1Z5', supplyType: 'B2B', isInterState: true, taxableValue: 200000, cgstRate: 0, sgstRate: 0, igstRate: 18, cessRate: 0, hsnCode: '9983', description: 'IT Consulting Services', quantity: 1, unit: 'NOS' },
          { invoiceNumber: 'INV-102', invoiceDate: '2024-04-08', recipientName: 'Mumbai Ltd', recipientGstin: '27PQRST5678D1Z2', supplyType: 'B2B', isInterState: true, taxableValue: 150000, cgstRate: 0, sgstRate: 0, igstRate: 18, cessRate: 0, hsnCode: '9983', description: 'Software Development', quantity: 1, unit: 'NOS' },
        ],
        taxLiability: { totalTaxableValue: 350000, totalCgst: 0, totalSgst: 0, totalIgst: 63000, totalCess: 0, totalTax: 63000 },
        itcClaimed: { cgstCredit: 5000, sgstCredit: 5000, igstCredit: 15400, cessCredit: 0, itcAvailable: 25400, itcUtilized: 25400, itcReversed: 0, itcCarriedForward: 0 },
        taxPaid: { cgstPaid: 0, sgstPaid: 0, igstPaid: 37600, cessPaid: 0, totalPaid: 37600, tdsDeducted: 0, netTaxPayable: 37600 },
        itcReconciliation: { totalItcAvailable: 25400, totalItcClaimed: 25400, reversedItc: 0 },
      },
    },
  });

  await prisma.gstPracticeCase.upsert({
    where: { id: 'gst-case-003' },
    update: {},
    create: {
      id: 'gst-case-003',
      title: 'GSTR-4 Filing - Composition Dealer',
      description: 'A composition scheme dealer with annual turnover of ₹40L. Practice filing GSTR-4 annual return with composition tax calculation.',
      returnType: 'GSTR_4',
      difficulty: 'BEGINNER',
      financialYear: '2024-25',
      gstin: '27COMP5678G1Z3',
      businessName: 'Patil Kirana Store',
      businessType: 'Composition',
      isInterState: false,
      tags: ['GSTR-4', 'composition', 'small business', 'beginner'],
      points: 100,
      caseData: {
        outwardSupplies: [
          { invoiceNumber: 'S-001', invoiceDate: '2024-04-15', recipientName: 'Customer 1', supplyType: 'B2C', isInterState: false, taxableValue: 350000, cgstRate: 0, sgstRate: 0, igstRate: 0, cessRate: 0, hsnCode: '1006', description: 'Rice', quantity: 500, unit: 'KG' },
          { invoiceNumber: 'S-002', invoiceDate: '2024-05-20', recipientName: 'Customer 2', supplyType: 'B2C', isInterState: false, taxableValue: 50000, cgstRate: 0, sgstRate: 0, igstRate: 0, cessRate: 0, hsnCode: '1701', description: 'Sugar', quantity: 200, unit: 'KG' },
        ],
        compositionType: 'MANUFACTURER_TRADER',
        totalTurnover: 400000,
      },
      correctAnswers: {
        outwardSupplies: [
          { invoiceNumber: 'S-001', invoiceDate: '2024-04-15', recipientName: 'Customer 1', supplyType: 'B2C', isInterState: false, taxableValue: 350000, cgstRate: 0, sgstRate: 0, igstRate: 0, cessRate: 0, hsnCode: '1006', description: 'Rice', quantity: 500, unit: 'KG' },
          { invoiceNumber: 'S-002', invoiceDate: '2024-05-20', recipientName: 'Customer 2', supplyType: 'B2C', isInterState: false, taxableValue: 50000, cgstRate: 0, sgstRate: 0, igstRate: 0, cessRate: 0, hsnCode: '1701', description: 'Sugar', quantity: 200, unit: 'KG' },
        ],
        taxLiability: { totalTaxableValue: 400000, totalCgst: 0, totalSgst: 0, totalIgst: 0, totalCess: 0, totalTax: 4000 },
        itcClaimed: { cgstCredit: 0, sgstCredit: 0, igstCredit: 0, cessCredit: 0, itcAvailable: 0, itcUtilized: 0, itcReversed: 0, itcCarriedForward: 0 },
        taxPaid: { cgstPaid: 2000, sgstPaid: 2000, igstPaid: 0, cessPaid: 0, totalPaid: 4000, tdsDeducted: 0, netTaxPayable: 4000 },
        itcReconciliation: { totalItcAvailable: 0, totalItcClaimed: 0, reversedItc: 0 },
      },
    },
  });

  // ─── GST Tax Rules ────────────────────────────────────────────────────────
  await prisma.gstTaxRule.upsert({
    where: { id: 'gst-rule-default' },
    update: {},
    create: {
      id: 'gst-rule-default',
      financialYear: '2024-25',
      cgstRate: 0,
      sgstRate: 0,
      igstRate: 0,
      cessRate: 0,
      description: 'Default GST rate configuration for FY 2024-25',
      isActive: true,
    },
  });

  // ─── HSN Codes ────────────────────────────────────────────────────────────
  const hsnCodes: { code: string; description: string; type: HsnType; cgstRate: number; sgstRate: number; igstRate: number; cessRate: number; isReverseCharge: boolean }[] = [
    { code: '0101', description: 'Live animals', type: 'GOODS', cgstRate: 0, sgstRate: 0, igstRate: 0, cessRate: 0, isReverseCharge: false },
    { code: '1006', description: 'Rice', type: 'GOODS', cgstRate: 0, sgstRate: 0, igstRate: 0, cessRate: 0, isReverseCharge: false },
    { code: '1701', description: 'Sugar', type: 'GOODS', cgstRate: 2.5, sgstRate: 2.5, igstRate: 5, cessRate: 0, isReverseCharge: false },
    { code: '2106', description: 'Food preparations', type: 'GOODS', cgstRate: 9, sgstRate: 9, igstRate: 18, cessRate: 0, isReverseCharge: false },
    { code: '3004', description: 'Medicines', type: 'GOODS', cgstRate: 6, sgstRate: 6, igstRate: 12, cessRate: 0, isReverseCharge: false },
    { code: '8471', description: 'Computers/Laptops', type: 'GOODS', cgstRate: 9, sgstRate: 9, igstRate: 18, cessRate: 0, isReverseCharge: false },
    { code: '8517', description: 'Mobile phones', type: 'GOODS', cgstRate: 9, sgstRate: 9, igstRate: 18, cessRate: 0, isReverseCharge: false },
    { code: '8703', description: 'Motor cars', type: 'GOODS', cgstRate: 14, sgstRate: 14, igstRate: 28, cessRate: 0, isReverseCharge: false },
    { code: '9983', description: 'IT/ITeS services', type: 'SERVICES', cgstRate: 9, sgstRate: 9, igstRate: 18, cessRate: 0, isReverseCharge: false },
    { code: '9973', description: 'Financial services', type: 'SERVICES', cgstRate: 9, sgstRate: 9, igstRate: 18, cessRate: 0, isReverseCharge: false },
    { code: '9985', description: 'Consulting services', type: 'SERVICES', cgstRate: 9, sgstRate: 9, igstRate: 18, cessRate: 0, isReverseCharge: false },
  ];

  for (const hsn of hsnCodes) {
    await prisma.hsnCode.upsert({
      where: { code: hsn.code },
      update: {},
      create: hsn,
    });
  }

  // ─── Articles ──────────────────────────────────────────────────────────────
  const articles = [
    {
      id: 'art-001',
      title: 'Introduction to Indian Income Tax',
      slug: 'intro-indian-income-tax',
      summary: 'Understand the basics of Indian Income Tax system, assessment years, and filing requirements.',
      category: 'Income Tax Basics',
      module: 'ITR' as const,
      tags: ['basics', 'ITR', 'assessment year'],
      readTimeMin: 8,
      content: `# Introduction to Indian Income Tax\n\n## What is Income Tax?\nIncome tax is a direct tax levied by the Government of India on the income earned by individuals and businesses in a financial year.\n\n## Key Concepts\n\n### Financial Year (FY) vs Assessment Year (AY)\n- **Financial Year (FY)**: The year in which income is earned (April 1 to March 31)\n- **Assessment Year (AY)**: The year following FY in which tax is assessed and filed\n- Example: Income earned in FY 2024-25 is filed in AY 2025-26\n\n## Five Heads of Income\n1. **Salary** - Employment income\n2. **House Property** - Rental income or notional rent\n3. **Business/Profession** - Self-employment income\n4. **Capital Gains** - Profit from sale of assets\n5. **Other Sources** - Interest, dividends, lottery\n\n## ITR Forms Overview\n- **ITR-1 (Sahaj)**: Salaried individuals, income ≤ ₹50L\n- **ITR-2**: Capital gains, foreign assets\n- **ITR-3**: Business/profession income\n- **ITR-4 (Sugam)**: Presumptive business\n- **ITR-5**: Firms, LLPs\n- **ITR-6**: Companies\n- **ITR-7**: Trusts, political parties`,
    },
    {
      id: 'art-002',
      title: 'Section 80C - Complete Guide',
      slug: 'section-80c-guide',
      summary: 'Everything you need to know about Section 80C deductions up to ₹1.5 lakh.',
      category: '80C',
      module: 'ITR' as const,
      tags: ['80C', 'deductions', 'PPF', 'ELSS', 'EPF'],
      readTimeMin: 10,
      content: `# Section 80C - Complete Guide\n\n## Overview\nSection 80C is the most popular tax-saving section. It allows deductions up to **₹1,50,000** per financial year.\n\n## Eligible Investments & Payments\n\n### Investments\n| Investment | Lock-in | Returns |\n|-----------|---------|--------|\n| PPF | 15 years | ~7.1% (tax-free) |\n| ELSS | 3 years | Market-linked |\n| NSC | 5 years | ~7.7% |\n| Tax Saving FD | 5 years | ~6-7% |\n| NPS Tier-I | Till 60 | Market-linked |\n\n### Payments\n- **EPF**: Employee Provident Fund contribution (12% of basic)\n- **Home Loan Principal**: Repayment of housing loan principal\n- **Tuition Fees**: For up to 2 children\n- **Life Insurance Premium**\n\n## Key Points\n- Maximum limit: **₹1,50,000**\n- Not available under New Tax Regime`,
    },
    {
      id: 'art-003',
      title: 'Section 80D - Health Insurance Deductions',
      slug: 'section-80d-health-insurance',
      summary: 'Learn how to claim deductions for health insurance premiums under Section 80D.',
      category: '80D',
      module: 'ITR' as const,
      tags: ['80D', 'health insurance', 'mediclaim'],
      readTimeMin: 6,
      content: `# Section 80D - Health Insurance Deductions\n\n## Deduction Limits\n\n| Category | Below 60 | Senior Citizen (60+) |\n|----------|----------|---------------------|\n| Self, Spouse & Children | ₹25,000 | ₹50,000 |\n| Parents | ₹25,000 | ₹50,000 |\n| **Maximum Total** | **₹50,000** | **₹1,00,000** |`,
    },
    {
      id: 'art-004',
      title: 'HRA Exemption Calculation',
      slug: 'hra-exemption-calculation',
      summary: 'Master HRA exemption calculation with formulas and examples.',
      category: 'HRA',
      module: 'ITR' as const,
      tags: ['HRA', 'salary', 'exemption'],
      readTimeMin: 7,
      content: `# HRA Exemption Calculation\n\n## Exemption Formula\nHRA exemption = **Minimum of**:\n1. Actual HRA received\n2. 50% of basic salary (metro) or 40% (non-metro)\n3. Actual rent paid - 10% of basic salary\n\n**Metro cities**: Delhi, Mumbai, Kolkata, Chennai`,
    },
    {
      id: 'art-005',
      title: 'Capital Gains Tax in India',
      slug: 'capital-gains-tax-india',
      summary: 'Understand STCG and LTCG on different asset types with current tax rates.',
      category: 'Capital Gains',
      module: 'ITR' as const,
      tags: ['capital gains', 'STCG', 'LTCG', 'equity'],
      readTimeMin: 12,
      content: `# Capital Gains Tax in India\n\n## Tax Rates (AY 2025-26)\n\n| Asset Type | STCG Rate | LTCG Rate | LTCG Exemption |\n|-----------|-----------|-----------|----------------|\n| Listed Equity/Equity MF | 20% | 12.5% | ₹1.25 lakh/year |\n| Debt MF | Slab rate | Slab rate | None |\n| Property | Slab rate | 20% with indexation | - |`,
    },
    {
      id: 'art-006',
      title: 'NPS - National Pension System Tax Benefits',
      slug: 'nps-tax-benefits',
      summary: 'Maximize tax savings through NPS with additional ₹50,000 deduction under 80CCD(1B).',
      category: 'NPS',
      module: 'ITR' as const,
      tags: ['NPS', '80CCD', 'pension'],
      readTimeMin: 8,
      content: `# NPS Tax Benefits\n\n## Section 80CCD(1B) - Additional Contribution\n- **EXTRA ₹50,000 deduction** OVER AND ABOVE 80C limit\n- Available under OLD regime only`,
    },
    {
      id: 'art-007',
      title: 'Section 24(b) - Home Loan Interest Deduction',
      slug: 'section-24b-home-loan',
      summary: 'Claim up to ₹2 lakh deduction on home loan interest under Section 24(b).',
      category: 'House Property',
      module: 'ITR' as const,
      tags: ['24b', 'home loan', 'interest'],
      readTimeMin: 7,
      content: `# Section 24(b) - Home Loan Interest\n\n## Deduction Limits\n| Property Type | Limit |\n|--------------|-------|\n| Self-Occupied | ₹2,00,000/year |\n| Let-Out | Actual interest (no cap) |`,
    },
    {
      id: 'art-008',
      title: 'Old Regime vs New Regime - Which is Better?',
      slug: 'old-vs-new-regime',
      summary: 'Comprehensive comparison of Old and New Tax Regimes to help you choose the right one.',
      category: 'Tax Planning',
      module: 'ITR' as const,
      tags: ['old regime', 'new regime', 'comparison'],
      readTimeMin: 10,
      content: `# Old vs New Tax Regime\n\n## Break-even Point\nIf your deductions exceed **₹3-3.5 lakh**, Old Regime is better.\nBelow that, New Regime saves more tax.`,
    },
    {
      id: 'art-gst-001',
      title: 'Introduction to GST in India',
      slug: 'intro-gst-india',
      summary: 'Understand the basics of Goods and Services Tax, its structure, and filing requirements.',
      category: 'GST Basics',
      module: 'GST' as const,
      tags: ['GST', 'basics', 'registration'],
      readTimeMin: 10,
      content: `# Introduction to GST\n\n## What is GST?\nGoods and Services Tax (GST) is an indirect tax levied on the supply of goods and services in India.\n\n## Tax Components\n- **CGST**: Central GST (collected by Centre)\n- **SGST**: State GST (collected by State)\n- **IGST**: Integrated GST (for inter-state supplies)\n- **Cess**: Additional cess on specific goods\n\n## GST Rates\n0%, 0.25%, 0.5%, 1%, 1.5%, 3%, 5%, 7.5%, 12%, 18%, 28%\n\n## Registration Threshold\n- Goods: ₹40 lakh (₹20 lakh for special category states)\n- Services: ₹20 lakh (₹10 lakh for special category states)\n\n## GST Return Types\n- **GSTR-1**: Outward supplies (monthly)\n- **GSTR-3B**: Summary return (monthly)\n- **GSTR-4**: Composition scheme (annual)\n- **GSTR-9**: Annual return\n- **GSTR-9C**: Reconciliation statement`,
    },
    {
      id: 'art-gst-002',
      title: 'Input Tax Credit (ITC) - Complete Guide',
      slug: 'itc-eligibility-guide',
      summary: 'Understand ITC eligibility, blocked credits, and utilization rules under GST.',
      category: 'ITC',
      module: 'GST' as const,
      tags: ['ITC', 'input tax credit', 'Section 17(5)'],
      readTimeMin: 12,
      content: `# Input Tax Credit (ITC)\n\n## What is ITC?\nITC allows businesses to reduce their tax liability by claiming credit for tax paid on input goods/services.\n\n## ITC Utilization Rules (CGST Rule 88A)\n1. First use IGST credit for IGST liability\n2. Then use IGST credit for CGST, then SGST\n3. Then use CGST credit for CGST, SGST credit for SGST\n4. Cess credit for cess liability\n\n## Blocked Credits (Section 17(5))\n- Motor vehicles (except for business of transport)\n- Food, beverages, club memberships\n- Health insurance, life insurance\n- Works contract services for immovable property\n- Goods lost, stolen, or destroyed\n\n## Conditions for ITC Claim\n1. Must have tax invoice\n2. Goods/services received\n3. Tax paid to supplier\n4. Return filed\n5. Tax invoice uploaded by supplier`,
    },
    {
      id: 'art-gst-003',
      title: 'IGST vs CGST vs SGST - When to Apply',
      slug: 'igst-vs-cgst-sgst',
      summary: 'Learn when to charge IGST vs CGST+SGST based on place of supply.',
      category: 'GST Basics',
      module: 'GST' as const,
      tags: ['IGST', 'CGST', 'SGST', 'inter-state', 'intra-state'],
      readTimeMin: 6,
      content: `# IGST vs CGST vs SGST\n\n## Intra-state Supply\n- Both supplier and recipient in same state\n- Charge **CGST + SGST** (split equally)\n- Example: Mumbai to Pune (both Maharashtra)\n\n## Inter-state Supply\n- Supplier and recipient in different states\n- Charge **IGST** (full rate)\n- Example: Mumbai to Delhi\n\n## Place of Supply Rules\n- Goods: Location where goods are delivered\n- Services: Location of recipient (generally)\n- Import: Place of recipient`,
    },
    {
      id: 'art-gst-004',
      title: 'GSTR-1 Filing - Step by Step Guide',
      slug: 'gstr-1-filing-guide',
      summary: 'Complete guide to filing GSTR-1 with all sections explained.',
      category: 'GSTR-1',
      module: 'GST' as const,
      tags: ['GSTR-1', 'filing', 'outward supplies'],
      readTimeMin: 15,
      content: `# GSTR-1 Filing Guide\n\n## Sections of GSTR-1\n1. **B2B Invoices**: Supplies to registered businesses\n2. **B2C Invoices**: Supplies to unregistered consumers\n3. **Export Invoices**: Zero-rated supplies\n4. **Credit/Debit Notes**: Adjustments to previous invoices\n5. **HSN Summary**: HSN-wise summary of all supplies\n6. **RCM Supplies**: Reverse charge mechanism supplies\n\n## Due Date\n- Monthly: 11th of next month\n- Quarterly (QRMP): Last day of next month after quarter\n\n## Key Points\n- All taxable supplies must be reported\n- HSN/SAC codes mandatory (4-digit for turnover ≤ ₹5Cr, 6-digit for > ₹5Cr)\n- B2B supplies require recipient GSTIN\n- Amendments to previous returns can be filed`,
    },
    {
      id: 'art-gst-005',
      title: 'Composition Scheme under GST',
      slug: 'gst-composition-scheme',
      summary: 'Understanding the composition scheme for small businesses under Section 10.',
      category: 'Composition',
      module: 'GST' as const,
      tags: ['composition', 'Section 10', 'small business'],
      readTimeMin: 8,
      content: `# Composition Scheme under GST\n\n## Eligibility\n- Turnover ≤ ₹1.5 Cr (₹75L for services)\n- Not engaged in inter-state sales\n- Not selling through e-commerce operators\n\n## Tax Rates\n| Category | Rate |\n|----------|------|\n| Manufacturer/Trader | 1% (0.5% CGST + 0.5% SGST) |\n| Restaurant | 0.5% (0.25% + 0.25%) |\n| Service Provider | 6% (3% + 3%) |\n\n## Restrictions\n- No ITC claim\n- Cannot issue tax invoice (can issue bill of supply)\n- Cannot make inter-state sales\n- Must mention "Composition Taxable Person" on invoices`,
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
      module: 'ITR' as const,
      difficulty: 'BEGINNER' as const,
      points: 10,
    },
    {
      question: 'What is the maximum deduction allowed under Section 80C?',
      options: ['₹1,00,000', '₹1,50,000', '₹2,00,000', '₹2,50,000'],
      correctAnswer: 1,
      explanation: 'Section 80C allows a maximum deduction of ₹1,50,000 per financial year.',
      category: '80C',
      module: 'ITR' as const,
      difficulty: 'BEGINNER' as const,
      points: 10,
    },
    {
      question: 'Health Insurance premium is claimed under which section?',
      options: ['Section 80C', 'Section 80CCD', 'Section 80D', 'Section 24(b)'],
      correctAnswer: 2,
      explanation: 'Health insurance premiums are deductible under Section 80D, not 80C.',
      category: '80D',
      module: 'ITR' as const,
      difficulty: 'BEGINNER' as const,
      points: 10,
    },
    {
      question: 'What additional deduction does Section 80CCD(1B) provide for NPS?',
      options: ['₹25,000', '₹50,000', '₹75,000', '₹1,00,000'],
      correctAnswer: 1,
      explanation: 'Section 80CCD(1B) provides an additional deduction of ₹50,000 for NPS, over and above the ₹1.5 lakh 80C limit.',
      category: 'NPS',
      module: 'ITR' as const,
      difficulty: 'INTERMEDIATE' as const,
      points: 15,
    },
    {
      question: 'Home loan interest deduction falls under which section?',
      options: ['Section 80C', 'Section 80EE', 'Section 24(b)', 'Section 80EEA'],
      correctAnswer: 2,
      explanation: 'Home loan interest is deductible under Section 24(b). The limit is ₹2 lakh for self-occupied property.',
      category: 'House Property',
      module: 'ITR' as const,
      difficulty: 'BEGINNER' as const,
      points: 10,
    },
    {
      question: 'What is the holding period for equity mutual funds to qualify as LTCG?',
      options: ['6 months', '12 months', '24 months', '36 months'],
      correctAnswer: 1,
      explanation: 'For listed equity and equity mutual funds, holding period must exceed 12 months for LTCG.',
      category: 'Capital Gains',
      module: 'ITR' as const,
      difficulty: 'INTERMEDIATE' as const,
      points: 15,
    },
    {
      question: 'Under New Tax Regime (AY 2025-26), what is the tax rate for ₹7L-₹10L income?',
      options: ['5%', '10%', '15%', '20%'],
      correctAnswer: 1,
      explanation: 'Under New Tax Regime for AY 2025-26, income between ₹7L-₹10L is taxed at 10%.',
      category: 'Tax Regimes',
      module: 'ITR' as const,
      difficulty: 'INTERMEDIATE' as const,
      points: 15,
    },
    {
      question: 'What is the LTCG tax rate on equity shares above exemption limit?',
      options: ['10%', '12.5%', '15%', '20%'],
      correctAnswer: 1,
      explanation: 'After Budget 2024, LTCG on equity shares and equity MF is taxed at 12.5% on gains exceeding ₹1.25 lakh.',
      category: 'Capital Gains',
      module: 'ITR' as const,
      difficulty: 'ADVANCED' as const,
      points: 20,
    },
    {
      question: 'HRA exemption is calculated as minimum of how many conditions?',
      options: ['Two', 'Three', 'Four', 'Five'],
      correctAnswer: 1,
      explanation: 'HRA exemption is the minimum of three conditions: actual HRA, 50%/40% of basic, rent minus 10% of basic.',
      category: 'HRA',
      module: 'ITR' as const,
      difficulty: 'INTERMEDIATE' as const,
      points: 15,
    },
    {
      question: 'Which ITR form should a salaried employee with income ≤ ₹50L use?',
      options: ['ITR-1', 'ITR-2', 'ITR-3', 'ITR-4'],
      correctAnswer: 0,
      explanation: 'ITR-1 (Sahaj) is for salaried individuals with income up to ₹50 lakh from salary, one house property, and other sources.',
      category: 'ITR Forms',
      module: 'ITR' as const,
      difficulty: 'BEGINNER' as const,
      points: 10,
    },
    {
      question: 'Which ITR form is used for presumptive business income under Section 44AD?',
      options: ['ITR-1', 'ITR-2', 'ITR-3', 'ITR-4'],
      correctAnswer: 3,
      explanation: 'ITR-4 (Sugam) is used for presumptive business income under Sections 44AD/44ADA/44AE.',
      category: 'ITR Forms',
      module: 'ITR' as const,
      difficulty: 'INTERMEDIATE' as const,
      points: 15,
    },
    {
      question: 'What is the presumptive income rate under Section 44AD for digital payments?',
      options: ['6%', '8%', '10%', '12%'],
      correctAnswer: 0,
      explanation: 'Under Section 44AD, for digital payments the presumptive income rate is 6% (instead of 8% for cash payments).',
      category: 'Presumptive Tax',
      module: 'ITR' as const,
      difficulty: 'ADVANCED' as const,
      points: 20,
    },
    {
      question: 'Standard deduction under New Tax Regime (AY 2025-26) is:',
      options: ['₹40,000', '₹50,000', '₹75,000', '₹1,00,000'],
      correctAnswer: 2,
      explanation: 'Budget 2024 increased the standard deduction under New Tax Regime to ₹75,000 for AY 2025-26.',
      category: 'Tax Regimes',
      module: 'ITR' as const,
      difficulty: 'INTERMEDIATE' as const,
      points: 15,
    },
    {
      question: 'STCG tax rate on equity shares (Section 111A) is:',
      options: ['10%', '15%', '20%', 'Slab rate'],
      correctAnswer: 2,
      explanation: 'After Budget 2024, STCG on equity shares and equity MF under Section 111A is taxed at 20% (increased from 15%).',
      category: 'Capital Gains',
      module: 'ITR' as const,
      difficulty: 'ADVANCED' as const,
      points: 20,
    },
    // ─── GST Quiz Questions ─────────────────────────────────────────────────
    {
      question: 'What does GST stand for?',
      options: ['Goods and Sales Tax', 'Goods and Services Tax', 'General Sales Tax', 'Goods and Supply Tax'],
      correctAnswer: 1,
      explanation: 'GST stands for Goods and Services Tax, an indirect tax levied on the supply of goods and services in India.',
      category: 'GST Basics',
      module: 'GST' as const,
      difficulty: 'BEGINNER' as const,
      points: 10,
    },
    {
      question: 'For an inter-state supply, which GST component is charged?',
      options: ['CGST only', 'SGST only', 'IGST', 'CGST + SGST'],
      correctAnswer: 2,
      explanation: 'For inter-state supplies (supplier and recipient in different states), IGST (Integrated GST) is charged at the full rate.',
      category: 'GST Basics',
      module: 'GST' as const,
      difficulty: 'BEGINNER' as const,
      points: 10,
    },
    {
      question: 'What is the GST registration threshold for goods (general category)?',
      options: ['₹10 lakh', '₹20 lakh', '₹40 lakh', '₹50 lakh'],
      correctAnswer: 2,
      explanation: 'The GST registration threshold for goods is ₹40 lakh (₹20 lakh for special category states).',
      category: 'GST Registration',
      module: 'GST' as const,
      difficulty: 'INTERMEDIATE' as const,
      points: 15,
    },
    {
      question: 'GSTR-1 is filed for reporting:',
      options: ['Inward supplies', 'Outward supplies', 'ITC claims', 'Tax payments'],
      correctAnswer: 1,
      explanation: 'GSTR-1 is filed to report details of all outward supplies made during the tax period.',
      category: 'GSTR-1',
      module: 'GST' as const,
      difficulty: 'BEGINNER' as const,
      points: 10,
    },
    {
      question: 'GSTR-3B is a:',
      options: ['Monthly summary return', 'Annual return', 'Quarterly return', 'Reconciliation statement'],
      correctAnswer: 0,
      explanation: 'GSTR-3B is a monthly summary return that includes details of outward supplies, ITC, and tax paid.',
      category: 'GSTR-3B',
      module: 'GST' as const,
      difficulty: 'BEGINNER' as const,
      points: 10,
    },
    {
      question: 'What is the composition scheme tax rate for manufacturers/traders?',
      options: ['0.5%', '1%', '3%', '6%'],
      correctAnswer: 1,
      explanation: 'Under the composition scheme, manufacturers and traders pay 1% GST (0.5% CGST + 0.5% SGST) on turnover.',
      category: 'Composition',
      module: 'GST' as const,
      difficulty: 'INTERMEDIATE' as const,
      points: 15,
    },
    {
      question: 'Which section of CGST Act deals with blocked ITC (ineligible credits)?',
      options: ['Section 16', 'Section 17(5)', 'Section 18', 'Section 20'],
      correctAnswer: 1,
      explanation: 'Section 17(5) of the CGST Act lists the blocked credits where ITC cannot be claimed (e.g., motor vehicles, food, insurance).',
      category: 'ITC',
      module: 'GST' as const,
      difficulty: 'ADVANCED' as const,
      points: 20,
    },
    {
      question: 'What is the due date for filing GSTR-1 (monthly)?',
      options: ['7th of next month', '11th of next month', '15th of next month', '20th of next month'],
      correctAnswer: 1,
      explanation: 'GSTR-1 is due on the 11th of the next month for monthly filers.',
      category: 'GSTR-1',
      module: 'GST' as const,
      difficulty: 'INTERMEDIATE' as const,
      points: 15,
    },
    {
      question: 'What is the due date for filing GSTR-3B (monthly)?',
      options: ['11th of next month', '15th of next month', '20th of next month', '25th of next month'],
      correctAnswer: 2,
      explanation: 'GSTR-3B is due on the 20th of the next month for monthly filers.',
      category: 'GSTR-3B',
      module: 'GST' as const,
      difficulty: 'INTERMEDIATE' as const,
      points: 15,
    },
    {
      question: 'GSTR-9 is:',
      options: ['Monthly return', 'Quarterly return', 'Annual return', 'Reconciliation statement'],
      correctAnswer: 2,
      explanation: 'GSTR-9 is the annual return that consolidates all monthly/quarterly returns filed during the financial year.',
      category: 'GSTR-9',
      module: 'GST' as const,
      difficulty: 'INTERMEDIATE' as const,
      points: 15,
    },
    {
      question: 'GSTR-9C is required for taxpayers with turnover exceeding:',
      options: ['₹1 Cr', '₹2 Cr', '₹5 Cr', '₹10 Cr'],
      correctAnswer: 2,
      explanation: 'GSTR-9C (reconciliation statement) is required for taxpayers with annual turnover exceeding ₹5 Cr.',
      category: 'GSTR-9C',
      module: 'GST' as const,
      difficulty: 'ADVANCED' as const,
      points: 20,
    },
    {
      question: 'Under the composition scheme, a dealer:',
      options: ['Can claim ITC', 'Cannot claim ITC', 'Can claim partial ITC', 'Can claim ITC only on capital goods'],
      correctAnswer: 1,
      explanation: 'Composition scheme dealers cannot claim Input Tax Credit (ITC) on their purchases.',
      category: 'Composition',
      module: 'GST' as const,
      difficulty: 'INTERMEDIATE' as const,
      points: 15,
    },
    {
      question: 'What is the maximum turnover for composition scheme eligibility?',
      options: ['₹50 lakh', '₹1 Cr', '₹1.5 Cr', '₹2 Cr'],
      correctAnswer: 2,
      explanation: 'The composition scheme is available for businesses with annual turnover up to ₹1.5 Cr (₹75L for service providers).',
      category: 'Composition',
      module: 'GST' as const,
      difficulty: 'INTERMEDIATE' as const,
      points: 15,
    },
    {
      question: 'In ITC utilization, which credit is used first for IGST liability?',
      options: ['CGST credit', 'SGST credit', 'IGST credit', 'Cess credit'],
      correctAnswer: 2,
      explanation: 'As per CGST Rule 88A, IGST credit is used first for IGST liability, then for CGST, then for SGST.',
      category: 'ITC',
      module: 'GST' as const,
      difficulty: 'ADVANCED' as const,
      points: 20,
    },
    {
      question: 'What is the 4% Health and Education Cess calculated on (ITR)?',
      options: ['Total income', 'Taxable income', 'Total tax liability (including surcharge)', 'Gross income'],
      correctAnswer: 2,
      explanation: 'Health and Education Cess of 4% is calculated on the total tax liability including surcharge.',
      category: 'Tax Calculation',
      module: 'ITR' as const,
      difficulty: 'INTERMEDIATE' as const,
      points: 15,
    },
  ];

  for (const q of quizQuestions) {
    await prisma.quizQuestion.create({ data: q }).catch(() => {});
  }

  // ─── Active Season ────────────────────────────────────────────────────────
  const seasonStart = new Date();
  seasonStart.setMonth(seasonStart.getMonth() - 1);
  const seasonEnd = new Date();
  seasonEnd.setMonth(seasonEnd.getMonth() + 2);

  const existingSeason = await prisma.season.findFirst({ where: { isActive: true } });
  if (!existingSeason) {
    await prisma.season.create({
      data: {
        name: 'Season 1 - FY 2024-25',
        theme: 'Tax Filing Championship',
        startDate: seasonStart,
        endDate: seasonEnd,
        isActive: true,
      },
    });
  }

  // ─── Learning Paths + Lessons ─────────────────────────────────────────────
  const paths = [
    {
      title: 'Beginner ITR Filing Path',
      description: 'Master the basics of ITR-1 filing — from salary income to deductions and tax computation.',
      module: 'ITR' as const,
      difficulty: 'BEGINNER' as const,
      totalLessons: 5,
      estimatedHours: 8,
      prerequisites: [] as string[],
      lessons: [
        { order: 1, title: 'Understanding ITR Forms', type: 'ARTICLE' as const, content: 'Learn which ITR form to use based on income sources. ITR-1 is for salary income up to ₹50L. ITR-2 for capital gains and multiple properties. ITR-3 for business income. ITR-4 for presumptive taxation.', duration: 15 },
        { order: 2, title: 'Salary Income & House Property', type: 'ARTICLE' as const, content: 'Salary income includes basic, HRA, allowances, perquisites. Standard deduction of ₹50,000. House property: municipal tax, interest on home loan (up to ₹2L for self-occupied, full for let-out).', duration: 20 },
        { order: 3, title: 'Deductions under Chapter VI-A', type: 'ARTICLE' as const, content: 'Section 80C (₹1.5L): PPF, ELSS, LIC, home loan principal. 80D: health insurance. 80CCD(1B): NPS (₹50K). 24b: home loan interest. 80TTA: savings interest (₹10K).', duration: 25 },
        { order: 4, title: 'Tax Computation & Regimes', type: 'PRACTICE' as const, content: 'Compare Old vs New regime. Old: higher rates, more deductions. New: lower rates, fewer deductions. Always compute both and choose the better one.', duration: 30 },
        { order: 5, title: 'Filing & Verification', type: 'QUIZ' as const, content: 'File online via e-filing portal. Verify via Aadhaar OTP, net banking, or bank ATM. Due date: July 31 for non-audit cases.', duration: 15 },
      ],
    },
    {
      title: 'GST Practitioner Path',
      description: 'Complete guide to GST registration, returns, ITC, and compliance for tax professionals.',
      module: 'GST' as const,
      difficulty: 'INTERMEDIATE' as const,
      totalLessons: 6,
      estimatedHours: 12,
      prerequisites: [] as string[],
      lessons: [
        { order: 1, title: 'GST Registration Basics', type: 'ARTICLE' as const, content: 'Threshold: ₹20L (services), ₹40L (goods). Special categories require mandatory registration regardless of threshold. Composition scheme: ₹1.5L turnover, 1% tax.', duration: 20 },
        { order: 2, title: 'GSTR-1: Outward Supplies', type: 'ARTICLE' as const, content: 'File monthly/quarterly. Report all outward supplies, rate-wise. Inter-state vs intra-state determines CGST+SGST or IGST. Due: 11th of next month.', duration: 25 },
        { order: 3, title: 'GSTR-3B: Summary Return', type: 'ARTICLE' as const, content: 'Monthly summary return. Report total outward, inward, ITC claimed, and net tax payable. Due: 20th of next month. Pay tax before filing.', duration: 25 },
        { order: 4, title: 'Input Tax Credit (ITC)', type: 'ARTICLE' as const, content: 'ITC available on business purchases. Blocked under §17(5): motor vehicles, food, club memberships. Must match GSTR-2B. Time limit: November 30 of next FY.', duration: 30 },
        { order: 5, title: 'Reverse Charge Mechanism', type: 'PRACTICE' as const, content: 'RCM: recipient pays tax instead of supplier. Applies to GTA, legal services, import of services, sponsorship. Must register if liable under RCM.', duration: 20 },
        { order: 6, title: 'GST Audit & Annual Return', type: 'QUIZ' as const, content: 'GSTR-9: Annual return (turnover > ₹2L). GSTR-9C: Reconciliation statement (turnover > ₹5L). Due: December 31 of next FY. Audit by CA/CM.', duration: 30 },
      ],
    },
    {
      title: 'Advanced Tax Planning Path',
      description: 'Capital gains, presumptive taxation, loss setoff, and compliance for complex cases.',
      module: 'BOTH' as const,
      difficulty: 'ADVANCED' as const,
      totalLessons: 5,
      estimatedHours: 10,
      prerequisites: [] as string[],
      lessons: [
        { order: 1, title: 'Capital Gains Taxation', type: 'ARTICLE' as const, content: 'STCG: held < 12 months (equity) or < 24 months (others). LTCG: longer holding. Equity LTCG: 10% above ₹1L. Debt LTCG: 20% with indexation. Section 54/54F: exemption on reinvestment in house.', duration: 30 },
        { order: 2, title: 'Presumptive Taxation (44AD/44ADA)', type: 'ARTICLE' as const, content: '44AD: Business turnover < ₹2L, declare 8% (6% digital). 44ADA: Professionals with gross receipts < ₹50L, declare 50%. No audit required. Advance tax in one installment.', duration: 25 },
        { order: 3, title: 'Loss Setoff & Carry Forward', type: 'ARTICLE' as const, content: 'Intra-head setoff first, then inter-head (except salary). Speculative loss only against speculative profit. House property loss: ₹2L setoff, rest carry forward 8 years. Capital loss carry forward: STCL 8 years, LTCL only against LTCG.', duration: 30 },
        { order: 4, title: 'Compliance: §234A/B/C/F', type: 'PRACTICE' as const, content: '234A: 1%/month on unpaid tax after due date. 234B: 1%/month if advance tax < 90%. 234C: 1%/month on installment shortfall. 234F: ₹5K (before Dec 31), ₹10K (after).', duration: 20 },
        { order: 5, title: 'Notices & Assessment', type: 'QUIZ' as const, content: '§143(1): Intimation. §143(2): Scrutiny notice. §148: Income escaping assessment. §133(6): Call for information. Respond within 30 days. Draft clear, factual responses.', duration: 25 },
      ],
    },
  ];

  for (const pathData of paths) {
    const { lessons, ...pathFields } = pathData;
    const path = await prisma.learningPath.create({
      data: pathFields,
    }).catch(() => null);
    if (!path) continue;

    for (const lesson of lessons) {
      await prisma.lesson.create({
        data: {
          ...lesson,
          pathId: path.id,
          isRequired: true,
        },
      }).catch(() => {});
    }
  }

  // ─── Additional Quiz Questions (Advanced Topics) ──────────────────────────
  const advancedQuiz = [
    {
      question: 'Under Section 44AD, what percentage of turnover is deemed as profit for businesses with turnover up to ₹2 crore?',
      options: ['6%', '8%', '10%', '12%'],
      correctAnswer: 1,
      explanation: 'Section 44AD deems 8% of turnover as profit (6% for digital transactions).',
      category: 'Presumptive Taxation',
      module: 'ITR' as const,
      difficulty: 'INTERMEDIATE' as const,
      points: 15,
    },
    {
      question: 'What is the maximum amount of loss from house property that can be set off against other income in a year?',
      options: ['₹1,00,000', '₹2,00,000', '₹3,00,000', 'No limit'],
      correctAnswer: 1,
      explanation: 'From AY 2018-19, setoff of house property loss against other income is limited to ₹2 lakh per year.',
      category: 'House Property',
      module: 'ITR' as const,
      difficulty: 'ADVANCED' as const,
      points: 20,
    },
    {
      question: 'Long-term capital gain on equity shares is exempt up to what amount per year?',
      options: ['₹50,000', '₹1,00,000', '₹2,00,000', '₹2,50,000'],
      correctAnswer: 1,
      explanation: 'LTCG on equity shares and equity mutual funds is exempt up to ₹1 lakh per financial year. Above that, 10% tax (without indexation).',
      category: 'Capital Gains',
      module: 'ITR' as const,
      difficulty: 'ADVANCED' as const,
      points: 20,
    },
    {
      question: 'Under Section 54F, to claim full exemption on LTCG from selling any asset, how much must be invested in a residential house?',
      options: ['Full sale consideration', 'Full capital gain', 'Net consideration must be fully invested', '50% of capital gain'],
      correctAnswer: 2,
      explanation: 'Section 54F: If the entire net consideration is invested in a residential house, full LTCG is exempt. If partial, proportional exemption.',
      category: 'Capital Gains',
      module: 'ITR' as const,
      difficulty: 'ADVANCED' as const,
      points: 20,
    },
    {
      question: 'What is the time limit for claiming ITC under GST?',
      options: ['30 days from invoice date', '60 days from invoice date', 'November 30 of next FY', 'One year from invoice date'],
      correctAnswer: 2,
      explanation: 'ITC must be claimed by November 30 of the following financial year (as per Section 16(4) of CGST Act).',
      category: 'ITC',
      module: 'GST' as const,
      difficulty: 'ADVANCED' as const,
      points: 20,
    },
    {
      question: 'Which of the following is NOT blocked under Section 17(5) of CGST Act?',
      options: ['Motor vehicle for personal use', 'Food and beverages', 'Office stationery', 'Club membership fees'],
      correctAnswer: 2,
      explanation: 'Office stationery is used for business and ITC is allowed. Motor vehicles, food, and club memberships are blocked under §17(5).',
      category: 'ITC',
      module: 'GST' as const,
      difficulty: 'ADVANCED' as const,
      points: 20,
    },
    {
      question: 'What is the penalty under Section 234F for filing ITR after December 31 but before the assessment year ends?',
      options: ['₹1,000', '₹5,000', '₹10,000', '₹50,000'],
      correctAnswer: 1,
      explanation: 'Section 234F: ₹5,000 if filed before Dec 31 of the AY, ₹10,000 if filed after. For small taxpayers (income < ₹5L), maximum is ₹1,000.',
      category: 'Compliance',
      module: 'ITR' as const,
      difficulty: 'INTERMEDIATE' as const,
      points: 15,
    },
    {
      question: 'Under Section 44ADA, what is the threshold for presumptive taxation for professionals?',
      options: ['₹25 lakh gross receipts', '₹50 lakh gross receipts', '₹75 lakh gross receipts', '₹1 crore gross receipts'],
      correctAnswer: 1,
      explanation: 'Section 44ADA applies to professionals with gross receipts up to ₹50 lakh. 50% of gross receipts is deemed as income.',
      category: 'Presumptive Taxation',
      module: 'ITR' as const,
      difficulty: 'INTERMEDIATE' as const,
      points: 15,
    },
    {
      question: 'GSTR-9C is required for businesses with annual turnover exceeding:',
      options: ['₹1 crore', '₹2 crore', '₹5 crore', '₹10 crore'],
      correctAnswer: 2,
      explanation: 'GSTR-9C (reconciliation statement) is required for businesses with aggregate turnover exceeding ₹5 crore. Must be audited by CA/CMA.',
      category: 'GST Audit',
      module: 'GST' as const,
      difficulty: 'ADVANCED' as const,
      points: 20,
    },
    {
      question: 'Speculative business loss can be set off against which of the following?',
      options: ['Salary income', 'House property income', 'Speculative business profit only', 'Capital gains'],
      correctAnswer: 2,
      explanation: 'Speculative business loss can only be set off against speculative business profit. It can be carried forward for 4 assessment years.',
      category: 'Loss Setoff',
      module: 'ITR' as const,
      difficulty: 'ADVANCED' as const,
      points: 20,
    },
  ];

  for (const q of advancedQuiz) {
    await prisma.quizQuestion.create({ data: q }).catch(() => {});
  }

  // ─── Additional Articles (Case Study Topics) ──────────────────────────────
  const additionalArticles = [
    {
      title: 'Understanding ITR-3: Business & Professional Income',
      slug: 'understanding-itr-3-business-professional-income',
      category: 'Business & Profession',
      module: 'ITR' as const,
      tags: ['ITR-3', 'Business', 'Profession', '44AD', '44ADA'],
      summary: 'A comprehensive guide to filing ITR-3 for businesses and professionals, including presumptive taxation options.',
      content: 'ITR-3 is for individuals and HUFs having income from business or profession...\n\n## Who Should File ITR-3?\n- Individuals running a proprietary business\n- Professionals (doctors, lawyers, consultants, freelancers)\n- Those who opt out of presumptive taxation under 44AD/44ADA\n\n## Key Schedules\n- Schedule P&L: Profit and loss statement\n- Schedule BP: Business profit computation\n- Schedule DPM/DRT: Depreciation\n- Schedule 44AD/44ADA: Presumptive taxation details\n\n## Presumptive vs Regular\nUnder 44AD: 8% of turnover (6% digital) deemed as profit. No audit needed.\nUnder 44ADA: 50% of gross receipts deemed as income for professionals.\nRegular filing: Actual P&L, balance sheet, audit if turnover > ₹1L (business) or ₹50L (profession).',
      readTimeMin: 12,
    },
    {
      title: 'Capital Gains: STCG vs LTCG and Exemptions',
      slug: 'capital-gains-stcg-vs-ltcg-exemptions',
      category: 'Capital Gains',
      module: 'ITR' as const,
      tags: ['Capital Gains', 'STCG', 'LTCG', 'Section 54', 'Section 54F'],
      summary: 'Master capital gains taxation — holding periods, tax rates, and key exemptions under Sections 54, 54F, and 54EC.',
      content: 'Capital gains arise when you sell a capital asset at a profit...\n\n## Holding Periods\n- Equity shares: 12 months (STCG < 12m, LTCG > 12m)\n- Immovable property: 24 months (STCG < 24m, LTCG > 24m)\n- Other assets: 36 months\n\n## Tax Rates\n- Equity STCG: 15%\n- Equity LTCG: 10% (above ₹1L exemption)\n- Non-equity STCG: Slab rate\n- Non-equity LTCG: 20% with indexation\n\n## Key Exemptions\n- Section 54: LTCG on house → reinvest in another house (₹2L exemption)\n- Section 54F: LTCG on any asset → reinvest entire net consideration in house\n- Section 54EC: LTCG → invest ₹50L in NHAI/REC bonds (5-year lock-in)\n- Section 54GB: LTCG on residential property → invest in SME business',
      readTimeMin: 15,
    },
    {
      title: 'GST Audit: GSTR-9 and GSTR-9C Filing Guide',
      slug: 'gst-audit-gstr-9-gstr-9c-filing-guide',
      category: 'GST Audit',
      module: 'GST' as const,
      tags: ['GSTR-9', 'GSTR-9C', 'GST Audit', 'Annual Return'],
      summary: 'Complete guide to GST annual return filing and audit reconciliation for businesses above the threshold.',
      content: 'GST audit is mandatory for businesses with aggregate turnover exceeding ₹2 crore...\n\n## GSTR-9 (Annual Return)\n- Required for: Turnover > ₹2 crore\n- Due date: December 31 of following FY\n- Contains: Consolidated details of all outward/inward supplies, ITC, tax paid\n\n## GSTR-9C (Reconciliation Statement)\n- Required for: Turnover > ₹5 crore\n- Due date: December 31 of following FY\n- Contains: Reconciliation between GSTR-9 and audited financials\n- Must be certified by CA/CMA\n\n## Key Reconciliation Points\n- Turnover as per books vs GSTR-1\n- ITC as per GSTR-2B vs books\n- Tax payable vs tax paid\n- RCM liabilities\n\n## Common Errors\n- Missing invoices in GSTR-1\n- ITC claimed but not reflected in GSTR-2B\n- RCM not accounted\n- Late fees and interest not reconciled',
      readTimeMin: 18,
    },
    {
      title: 'Handling Income Tax Notices: A CA\'s Guide',
      slug: 'handling-income-tax-notices-ca-guide',
      category: 'Notices & Assessment',
      module: 'ITR' as const,
      tags: ['Notices', 'Assessment', '143(1)', '143(2)', '148'],
      summary: 'How to identify, respond to, and resolve various income tax notices — from intimation to scrutiny assessment.',
      content: 'Income tax notices can be daunting but understanding them is crucial for any CA...\n\n## Types of Notices\n\n### Section 143(1) - Intimation\n- Automated check of arithmetic errors and deductions\n- Response: File revised return if needed\n- Time: Usually within 1 year of filing\n\n### Section 143(2) - Scrutiny Notice\n- Detailed examination of return\n- Response: Submit documents and explanations\n- Time: Within 6 months of end of assessment year\n\n### Section 148 - Income Escaping Assessment\n- When income has escaped assessment\n- Response: File return within 30-60 days\n- Time: Up to 4-6 years depending on amount\n\n### Section 133(6) - Call for Information\n- Requesting books of accounts or documents\n- Response: Submit requested documents\n- Time: As specified in notice\n\n## How to Respond\n1. Read the notice carefully\n2. Identify the section and issue\n3. Gather supporting documents\n4. Draft a clear, factual response\n5. File online via e-filing portal\n6. Keep acknowledgment\n\n## Common Mistakes\n- Ignoring the notice\n- Missing the deadline\n- Incomplete responses\n- Not keeping copies of submissions',
      readTimeMin: 20,
    },
    {
      title: 'Loss Setoff and Carry Forward: Complete Rules',
      slug: 'loss-setoff-carry-forward-complete-rules',
      category: 'Loss Setoff',
      module: 'ITR' as const,
      tags: ['Loss', 'Setoff', 'Carry Forward', 'Capital Loss', 'House Property'],
      summary: 'Comprehensive guide to intra-head and inter-head loss setoff, carry forward periods, and ITR reporting.',
      content: 'Loss setoff rules determine how you can adjust losses against income...\n\n## Intra-Head Setoff\nLoss from one source can be set off against income from another source under the same head:\n- Salary loss: Not possible (salary can\'t be negative)\n- House property: All HP losses can be set off against each other\n- Business: Non-speculative vs speculative losses have different rules\n- Capital gains: STCL vs LTCL have different setoff rules\n\n## Inter-Head Setoff\nAfter intra-head, remaining loss can be set off against other heads:\n- HP loss: Up to ₹2L against any income\n- Business loss: Against any income except salary\n- Speculative loss: Only against speculative profit (no inter-head)\n- Capital loss: Only against capital gains (no inter-head)\n\n## Carry Forward Periods\n- House property loss: 8 years (only against HP income)\n- Business loss (non-speculative): 8 years\n- Speculative business loss: 4 years\n- Short-term capital loss: 8 years (against STCG and LTCG)\n- Long-term capital loss: 8 years (only against LTCG)\n\n## ITR Reporting\n- File ITR before due date to carry forward\n- Report in "Schedule CFL" (Carry Forward of Losses)\n- Maintain records of losses and setoff history',
      readTimeMin: 16,
    },
  ];

  for (const article of additionalArticles) {
    await prisma.article.create({ data: article }).catch(() => {});
  }

  console.log('✅ Database seeded successfully!');
  console.log('📧 Admin: admin@caos.edu / Admin@1234');
  console.log('📧 Student: student@caos.edu / Student@1234');
  console.log('📋 ITR Forms: ITR-1 through ITR-7 seeded');
  console.log('📋 GST Practice Cases: 3 cases seeded (GSTR-1, GSTR-3B, GSTR-4)');
  console.log('📚 Articles: 18 articles seeded (8 ITR + 5 GST + 5 advanced)');
  console.log('❓ Quiz Questions: 39 questions seeded (15 ITR + 14 GST + 10 advanced)');
  console.log('🏷️ HSN Codes: 11 codes seeded');
  console.log('🏅 Badges: 13 badges seeded');
  console.log('🏆 Active Season: Season 1 - FY 2024-25');
  console.log('🛤️ Learning Paths: 3 paths with 16 lessons seeded');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
