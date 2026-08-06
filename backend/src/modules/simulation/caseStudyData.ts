/**
 * Case Study Data — 16 pre-built CA simulation case studies
 * Covering tiers 1-5 with diverse scenarios (salary, crypto, NRI, partnership, e-commerce, startup, listed company)
 * Each case has: narrative, client details, financial data, correct answers, assessment rubric
 */

export interface CaseStudyData {
  tier: number;
  title: string;
  category: 'ITR' | 'GST' | 'COMBINED';
  narrative: string;
  clientDetails: {
    name: string;
    pan: string;
    age: number;
    occupation: string;
    itrFormType: string;
    isGstRegistered: boolean;
    gstin?: string;
    businessType?: string;
    assessmentYear: string;
  };
  financialData: {
    salary?: Record<string, number | boolean>;
    houseProperty?: Array<Record<string, unknown>>;
    capitalGains?: Array<Record<string, unknown>>;
    businessIncome?: Record<string, unknown>;
    otherSources?: Record<string, number>;
    deductions?: Array<{ section: string; description: string; amount: number }>;
    gst?: {
      outwardSupplies?: Array<Record<string, unknown>>;
      inwardSupplies?: Array<Record<string, unknown>>;
      itcOpening?: Record<string, number>;
      tdsDeducted?: number;
      marketplaceTCS?: number;
    };
    tds?: number;
    advanceTaxPaid?: number;
    filingDate?: string;
    dueDate?: string;
  };
  correctAnswers: {
    incomeHeads: string[];
    deductionClassification: Record<string, string>;
    recommendedRegime: 'OLD' | 'NEW';
    taxLiability: { old: number; new: number };
    taxableIncome: { old: number; new: number };
    totalDeductions: number;
    compliance?: {
      interest234A: number;
      interest234B: number;
      interest234C: number;
      penalty234F: number;
    };
    gst?: {
      totalOutputTax: number;
      totalInputTax: number;
      netTaxLiability: number;
      itcCarriedForward: number;
    };
  };
  assessmentRubric: {
    steps: Array<{
      name: string;
      maxMarks: number;
      description: string;
    }>;
  };
  notices?: Array<{
    type: string;
    description: string;
    data: Record<string, unknown>;
    correctResponse: string;
    dueDate?: string;
  }>;
  estimatedTime: number;
}

export const CASE_STUDIES: CaseStudyData[] = [
  // ═══════════════════════════════════════════════════════════════════════════
  // TIER 1: BEGINNER (ITR-1, Salary + simple deductions)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    tier: 1,
    title: 'Salaried Employee — Standard Deductions',
    category: 'ITR',
    narrative: 'Rajesh Kumar, 32, is a software engineer at Tata Consultancy Services in Bengaluru. He earns ₹18,50,000 annually (CTC). His employer has deducted ₹1,86,000 as TDS. Rajesh has invested ₹1,50,000 in PPF and ELSS (Section 80C), paid ₹35,000 for health insurance (Section 80D), and contributes ₹50,000 to NPS (Section 80CCD(1B)). He lives in a rented house paying ₹3,00,000/year rent and receives ₹1,20,000 HRA. He has ₹45,000 interest from FDs. Help him file his ITR-1 for AY 2025-26.',
    clientDetails: {
      name: 'Rajesh Kumar',
      pan: 'ABCPE1234K',
      age: 32,
      occupation: 'Software Engineer',
      itrFormType: 'ITR-1',
      isGstRegistered: false,
      assessmentYear: 'AY_2025_26',
    },
    financialData: {
      salary: {
        annualCTC: 1850000,
        basicSalary: 925000,
        hra: 120000,
        specialAllowance: 630000,
        bonus: 100000,
        lta: 25000,
        employerNPS: 50000,
        epfContribution: 111000,
        professionalTax: 2400,
        tdsDeducted: 186000,
        rentPaid: 300000,
        isMetroCity: true,
      },
      otherSources: { fdInterest: 45000, savingsInterest: 8000, dividends: 12000, other: 0 },
      deductions: [
        { section: '80C', description: 'PPF Contribution', amount: 100000 },
        { section: '80C', description: 'ELSS Mutual Fund', amount: 50000 },
        { section: '80D', description: 'Health Insurance Premium', amount: 35000 },
        { section: '80CCD(1B)', description: 'NPS Additional Contribution', amount: 50000 },
        { section: '80TTA', description: 'Savings Account Interest', amount: 8000 },
      ],
      tds: 186000,
      advanceTaxPaid: 0,
      filingDate: '2025-07-31',
      dueDate: '2025-07-31',
    },
    correctAnswers: {
      incomeHeads: ['SALARY', 'OTHER_SOURCES'],
      deductionClassification: {
        'PPF Contribution': '80C',
        'ELSS Mutual Fund': '80C',
        'Health Insurance Premium': '80D',
        'NPS Additional Contribution': '80CCD(1B)',
        'Savings Account Interest': '80TTA',
      },
      recommendedRegime: 'OLD',
      taxLiability: { old: 166600, new: 169000 },
      taxableIncome: { old: 1497600, new: 1700000 },
      totalDeductions: 243000,
      compliance: { interest234A: 0, interest234B: 0, interest234C: 0, penalty234F: 0 },
    },
    assessmentRubric: {
      steps: [
        { name: 'Income Head Identification', maxMarks: 10, description: 'Correctly identify Salary + Other Sources' },
        { name: 'Salary Computation', maxMarks: 15, description: 'Compute net salary after HRA, standard deduction, professional tax' },
        { name: 'Deduction Classification', maxMarks: 25, description: 'Classify all 5 deductions to correct sections' },
        { name: 'Deduction Limits Application', maxMarks: 15, description: 'Apply 80C ₹1.5L cap, 80D ₹25K cap, 80CCD(1B) ₹50K, 80TTA ₹10K' },
        { name: 'Regime Selection', maxMarks: 15, description: 'Compare old vs new and recommend optimal regime' },
        { name: 'Tax Computation', maxMarks: 15, description: 'Calculate final tax liability with slabs, cess, rebate' },
        { name: 'TDS Reconciliation', maxMarks: 5, description: 'Reconcile TDS and compute net payable/refund' },
      ],
    },
    estimatedTime: 20,
  },
  {
    tier: 1,
    title: 'Teacher with Home Loan — Simple Filing',
    category: 'ITR',
    narrative: 'Sunita Reddy, 45, is a government school teacher in Hyderabad earning ₹8,50,000 annually. She has a self-occupied house with a home loan interest of ₹1,80,000/year. She has invested ₹80,000 in EPF and paid ₹20,000 for health insurance. Her employer deducted ₹42,000 TDS. She also has ₹15,000 interest from savings account. File her ITR-1 for AY 2025-26.',
    clientDetails: {
      name: 'Sunita Reddy',
      pan: 'BCDPR5678L',
      age: 45,
      occupation: 'Government Teacher',
      itrFormType: 'ITR-1',
      isGstRegistered: false,
      assessmentYear: 'AY_2025_26',
    },
    financialData: {
      salary: {
        annualCTC: 850000,
        basicSalary: 425000,
        hra: 0,
        specialAllowance: 300000,
        bonus: 50000,
        lta: 0,
        employerNPS: 0,
        epfContribution: 51000,
        professionalTax: 2400,
        tdsDeducted: 42000,
        rentPaid: 0,
        isMetroCity: false,
      },
      houseProperty: [{ type: 'SELF_OCCUPIED', homeLoanInterest: 180000 }],
      otherSources: { fdInterest: 0, savingsInterest: 15000, dividends: 0, other: 0 },
      deductions: [
        { section: '80C', description: 'EPF Contribution', amount: 80000 },
        { section: '80D', description: 'Health Insurance Premium', amount: 20000 },
        { section: '24b', description: 'Home Loan Interest', amount: 180000 },
        { section: '80TTA', description: 'Savings Account Interest', amount: 15000 },
      ],
      tds: 42000,
      advanceTaxPaid: 0,
      filingDate: '2025-07-20',
      dueDate: '2025-07-31',
    },
    correctAnswers: {
      incomeHeads: ['SALARY', 'HOUSE_PROPERTY', 'OTHER_SOURCES'],
      deductionClassification: {
        'EPF Contribution': '80C',
        'Health Insurance Premium': '80D',
        'Home Loan Interest': '24b',
        'Savings Account Interest': '80TTA',
      },
      recommendedRegime: 'OLD',
      taxLiability: { old: 18200, new: 31200 },
      taxableIncome: { old: 537600, new: 775000 },
      totalDeductions: 115000,
      compliance: { interest234A: 0, interest234B: 0, interest234C: 0, penalty234F: 0 },
    },
    assessmentRubric: {
      steps: [
        { name: 'Income Head Identification', maxMarks: 10, description: 'Identify Salary + House Property + Other Sources' },
        { name: 'Salary Computation', maxMarks: 15, description: 'Net salary after standard deduction and professional tax' },
        { name: 'House Property Income', maxMarks: 15, description: 'Deduct home loan interest up to ₹2L under 24(b)' },
        { name: 'Deduction Classification', maxMarks: 20, description: 'Classify EPF, health insurance, home loan, savings interest' },
        { name: 'Regime Selection', maxMarks: 15, description: 'Old regime better due to home loan + EPF deductions' },
        { name: 'Tax Computation', maxMarks: 20, description: 'Calculate tax with 87A rebate (income < ₹5L old regime)' },
        { name: 'TDS Reconciliation', maxMarks: 5, description: 'TDS > tax liability → refund due' },
      ],
    },
    estimatedTime: 20,
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // TIER 2: EASY (ITR-2, Capital gains + multiple HP)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    tier: 2,
    title: 'Executive with Equity Capital Gains',
    category: 'ITR',
    narrative: 'Vikram Mehta, 38, is a marketing executive at Hindustan Unilever earning ₹24,00,000 CTC in Mumbai. He sold equity mutual funds this year: LTCG of ₹3,20,000 (purchased 3 years ago, sold in Nov 2024) and STCG of ₹85,000 (purchased in Aug 2024, sold in Dec 2024). He has a self-occupied flat with home loan interest of ₹2,10,000 and a let-out property earning ₹3,60,000 rent (municipal tax ₹36,000). He invested ₹1,50,000 in 80C, paid ₹50,000 health insurance (including parents senior citizen), ₹50,000 NPS, and has ₹78,000 FD interest. His employer deducted ₹2,45,000 TDS. File ITR-2 for AY 2025-26.',
    clientDetails: {
      name: 'Vikram Mehta',
      pan: 'CDEPM9012N',
      age: 38,
      occupation: 'Marketing Executive',
      itrFormType: 'ITR-2',
      isGstRegistered: false,
      assessmentYear: 'AY_2025_26',
    },
    financialData: {
      salary: {
        annualCTC: 2400000,
        basicSalary: 1200000,
        hra: 180000,
        specialAllowance: 850000,
        bonus: 150000,
        lta: 40000,
        employerNPS: 60000,
        epfContribution: 144000,
        professionalTax: 2400,
        tdsDeducted: 245000,
        rentPaid: 420000,
        isMetroCity: true,
      },
      houseProperty: [
        { type: 'SELF_OCCUPIED', homeLoanInterest: 210000 },
        { type: 'LET_OUT', annualRent: 360000, municipalTax: 36000, homeLoanInterest: 0 },
      ],
      capitalGains: [
        { assetType: 'EQUITY_MF', purchasePrice: 800000, salePrice: 1120000, purchaseDate: '2021-06-15', saleDate: '2024-11-20', type: 'LTCG' },
        { assetType: 'EQUITY_MF', purchasePrice: 500000, salePrice: 585000, purchaseDate: '2024-08-10', saleDate: '2024-12-15', type: 'STCG' },
      ],
      otherSources: { fdInterest: 78000, savingsInterest: 12000, dividends: 25000, other: 0 },
      deductions: [
        { section: '80C', description: 'PPF + ELSS + EPF', amount: 150000 },
        { section: '80D', description: 'Health Insurance (self + parents senior)', amount: 50000 },
        { section: '80CCD(1B)', description: 'NPS Additional', amount: 50000 },
        { section: '24b', description: 'Home Loan Interest (self-occupied)', amount: 200000 },
        { section: '80TTA', description: 'Savings Account Interest', amount: 10000 },
      ],
      tds: 245000,
      advanceTaxPaid: 120000,
      filingDate: '2025-07-31',
      dueDate: '2025-07-31',
    },
    correctAnswers: {
      incomeHeads: ['SALARY', 'HOUSE_PROPERTY', 'CAPITAL_GAINS', 'OTHER_SOURCES'],
      deductionClassification: {
        'PPF + ELSS + EPF': '80C',
        'Health Insurance (self + parents senior)': '80D',
        'NPS Additional': '80CCD(1B)',
        'Home Loan Interest (self-occupied)': '24b',
        'Savings Account Interest': '80TTA',
      },
      recommendedRegime: 'OLD',
      taxLiability: { old: 412500, new: 455600 },
      taxableIncome: { old: 2525600, new: 2950000 },
      totalDeductions: 460000,
      compliance: { interest234A: 0, interest234B: 0, interest234C: 0, penalty234F: 0 },
    },
    assessmentRubric: {
      steps: [
        { name: 'Income Head Identification', maxMarks: 10, description: 'Identify all 4 income heads including capital gains' },
        { name: 'Salary Computation', maxMarks: 10, description: 'HRA exemption for Mumbai metro, standard deduction' },
        { name: 'House Property — Self Occupied', maxMarks: 10, description: 'Deduct home loan interest capped at ₹2L' },
        { name: 'House Property — Let Out', maxMarks: 10, description: 'GAV = Rent - Municipal Tax, 30% standard deduction' },
        { name: 'Capital Gains — LTCG Equity', maxMarks: 15, description: 'LTCG ₹1.25L exemption, 12.5% on balance' },
        { name: 'Capital Gains — STCG Equity', maxMarks: 10, description: 'STCG at 20% on equity' },
        { name: 'Deduction Classification', maxMarks: 15, description: 'Classify all 5 deductions correctly' },
        { name: 'Regime Selection', maxMarks: 10, description: 'Old regime better with heavy deductions' },
        { name: 'Tax Computation', maxMarks: 10, description: 'Slab tax + special rate CG tax + cess' },
      ],
    },
    estimatedTime: 35,
  },
  {
    tier: 2,
    title: 'Doctor with Two House Properties',
    category: 'ITR',
    narrative: 'Dr. Anjali Sharma, 42, is a cardiologist at Fortis Hospital, Delhi earning ₹28,00,000. She owns two flats: one self-occupied (home loan interest ₹1,50,000) and one let out at ₹4,80,000/year (municipal tax ₹48,000, home loan interest ₹3,20,000). She sold gold jewelry (purchased 2019 for ₹2,00,000, sold Dec 2024 for ₹3,50,000 — LTCG). She paid ₹75,000 health insurance, ₹1,50,000 in 80C (PPF + life insurance), and has ₹1,20,000 FD interest. TDS deducted: ₹3,10,000. File ITR-2 for AY 2025-26.',
    clientDetails: {
      name: 'Dr. Anjali Sharma',
      pan: 'DEFPS3456O',
      age: 42,
      occupation: 'Cardiologist',
      itrFormType: 'ITR-2',
      isGstRegistered: false,
      assessmentYear: 'AY_2025_26',
    },
    financialData: {
      salary: {
        annualCTC: 2800000,
        basicSalary: 1400000,
        hra: 200000,
        specialAllowance: 1000000,
        bonus: 180000,
        lta: 0,
        employerNPS: 0,
        epfContribution: 168000,
        professionalTax: 2400,
        tdsDeducted: 310000,
        rentPaid: 0,
        isMetroCity: true,
      },
      houseProperty: [
        { type: 'SELF_OCCUPIED', homeLoanInterest: 150000 },
        { type: 'LET_OUT', annualRent: 480000, municipalTax: 48000, homeLoanInterest: 320000 },
      ],
      capitalGains: [
        { assetType: 'GOLD', purchasePrice: 200000, salePrice: 350000, purchaseDate: '2019-03-10', saleDate: '2024-12-15', type: 'LTCG' },
      ],
      otherSources: { fdInterest: 120000, savingsInterest: 15000, dividends: 30000, other: 0 },
      deductions: [
        { section: '80C', description: 'PPF + Life Insurance Premium', amount: 150000 },
        { section: '80D', description: 'Health Insurance (family + parents)', amount: 75000 },
        { section: '24b', description: 'Home Loan Interest (self-occupied)', amount: 150000 },
        { section: '80TTA', description: 'Savings Account Interest', amount: 10000 },
      ],
      tds: 310000,
      advanceTaxPaid: 150000,
      filingDate: '2025-08-05',
      dueDate: '2025-07-31',
    },
    correctAnswers: {
      incomeHeads: ['SALARY', 'HOUSE_PROPERTY', 'CAPITAL_GAINS', 'OTHER_SOURCES'],
      deductionClassification: {
        'PPF + Life Insurance Premium': '80C',
        'Health Insurance (family + parents)': '80D',
        'Home Loan Interest (self-occupied)': '24b',
        'Savings Account Interest': '80TTA',
      },
      recommendedRegime: 'OLD',
      taxLiability: { old: 495200, new: 542800 },
      taxableIncome: { old: 2896600, new: 3400000 },
      totalDeductions: 385000,
      compliance: { interest234A: 2100, interest234B: 0, interest234C: 0, penalty234F: 5000 },
    },
    assessmentRubric: {
      steps: [
        { name: 'Income Head Identification', maxMarks: 10, description: 'All 4 heads: Salary, HP (2 properties), CG, OS' },
        { name: 'Salary Computation', maxMarks: 10, description: 'Standard deduction, professional tax' },
        { name: 'Self-Occupied HP', maxMarks: 10, description: 'Loss capped at ₹2L, interest ₹1.5L' },
        { name: 'Let-Out HP', maxMarks: 15, description: 'GAV, municipal tax, 30% std deduction, full interest' },
        { name: 'Capital Gains — Gold LTCG', maxMarks: 15, description: 'LTCG at 20% with indexation (pre-Jul 2024)' },
        { name: 'Deduction Classification', maxMarks: 15, description: 'All 4 deductions correctly classified' },
        { name: 'Regime Selection', maxMarks: 10, description: 'Old regime better with 2 HP + deductions' },
        { name: 'Tax + Compliance', maxMarks: 15, description: 'Tax computation + §234A (late filing) + §234F penalty' },
      ],
    },
    notices: [
      {
        type: 'INTIMATION_143_1',
        description: 'Intimation under Section 143(1) — Mismatch in capital gains reporting. CPC detected unreported gold sale proceeds.',
        data: { mismatchFields: ['Capital Gains — Gold Sale'], reportedCG: 0, detectedCG: 150000 },
        correctResponse: 'Acknowledge the capital gains from gold sale. LTCG of ₹1,50,000 on gold sold in Dec 2024. Tax payable at 20% with indexation = ₹21,000 (after indexation benefit). Request for rectification under Section 154 to include the capital gains in the return.',
        dueDate: '2025-09-15',
      },
    ],
    estimatedTime: 35,
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // TIER 3: MEDIUM (ITR-3/4, Business/Presumptive + advance tax)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    tier: 3,
    title: 'Freelance Designer — Presumptive Taxation 44ADA',
    category: 'ITR',
    narrative: 'Sneha Gupta, 29, is a freelance UI/UX designer in Pune. Her gross professional receipts for FY 2024-25 are ₹42,00,000, of which ₹40,00,000 received via bank transfer (digital) and ₹2,00,000 in cash. She opts for presumptive taxation under Section 44ADA. She has paid ₹45,000 TDS (Form 16A from various clients) and ₹60,000 advance tax. She also has ₹18,000 interest from savings. She has a home office with rent of ₹3,60,000. File ITR-4 for AY 2025-26. She filed on 15th August 2025.',
    clientDetails: {
      name: 'Sneha Gupta',
      pan: 'CDEPG3456N',
      age: 29,
      occupation: 'Freelance UI/UX Designer',
      itrFormType: 'ITR-4',
      isGstRegistered: false,
      assessmentYear: 'AY_2025_26',
    },
    financialData: {
      businessIncome: {
        type: 'PRESUMPTIVE_44ADA',
        professionReceipts: 4200000,
        digitalReceipts: 4000000,
      },
      otherSources: { fdInterest: 0, savingsInterest: 18000, dividends: 0, other: 0 },
      deductions: [
        { section: '80TTA', description: 'Savings Account Interest', amount: 10000 },
      ],
      tds: 45000,
      advanceTaxPaid: 60000,
      filingDate: '2025-08-15',
      dueDate: '2025-07-31',
    },
    correctAnswers: {
      incomeHeads: ['BUSINESS', 'OTHER_SOURCES'],
      deductionClassification: {
        'Savings Account Interest': '80TTA',
      },
      recommendedRegime: 'NEW',
      taxLiability: { old: 231400, new: 218500 },
      taxableIncome: { old: 2109000, new: 2099000 },
      totalDeductions: 10000,
      compliance: { interest234A: 2100, interest234B: 0, interest234C: 0, penalty234F: 5000 },
    },
    assessmentRubric: {
      steps: [
        { name: 'Income Head Identification', maxMarks: 10, description: 'Business income + Other Sources' },
        { name: '44ADA Eligibility Check', maxMarks: 15, description: 'Receipts ≤ ₹50L → eligible, 50% presumptive rate' },
        { name: 'Presumptive Income Calculation', maxMarks: 15, description: '50% of ₹42L = ₹21L presumptive income' },
        { name: 'Other Sources', maxMarks: 5, description: '₹18K savings interest, 80TTA ₹10K deduction' },
        { name: 'Regime Selection', maxMarks: 15, description: 'New regime better (fewer deductions available)' },
        { name: 'Tax Computation', maxMarks: 15, description: 'Tax on ₹20.99L new regime slabs + cess' },
        { name: 'Advance Tax Check', maxMarks: 10, description: '44ADA: 100% advance tax by 15th March' },
        { name: 'Compliance — Late Filing', maxMarks: 15, description: '§234A interest + §234F ₹5,000 penalty (filed after 31-Jul)' },
      ],
    },
    notices: [
      {
        type: 'DEFECTIVE_139_9',
        description: 'Defective return notice under Section 139(9) — ITR-4 filed but audit under Section 44AB not applicable. However, presumptive income reported at less than 50% of gross receipts.',
        data: { filedForm: 'ITR-4', reportedPresumptiveRate: 40, correctRate: 50, reason: 'Presumptive income must be 50% of gross receipts under 44ADA' },
        correctResponse: 'Acknowledge the defective return notice. The presumptive income under Section 44ADA should be 50% of gross receipts (₹42,00,000 × 50% = ₹21,00,000), not 40%. File a revised return under Section 139(5) with corrected presumptive income of ₹21,00,000.',
        dueDate: '2025-09-20',
      },
    ],
    estimatedTime: 30,
  },
  {
    tier: 3,
    title: 'Small Trader — Presumptive 44AD with Advance Tax',
    category: 'ITR',
    narrative: 'Amit Patel, 35, runs a retail grocery shop "Amit Kirana Store" in Ahmedabad. His annual turnover is ₹1,80,00,000 (₹1,70,00,000 via UPI/bank, ₹10,00,000 cash). He opts for presumptive taxation under Section 44AD. He has a self-occupied house with home loan interest of ₹1,20,000. He invested ₹1,00,000 in PPF and paid ₹25,000 health insurance. TDS: ₹0 (no TDS on business). Advance tax paid: ₹2,00,000. He filed on time (31st July 2025). File ITR-4 for AY 2025-26.',
    clientDetails: {
      name: 'Amit Patel',
      pan: 'XYZAP9012M',
      age: 35,
      occupation: 'Retail Trader (Grocery)',
      itrFormType: 'ITR-4',
      isGstRegistered: true,
      gstin: '27XYZAP9012M1Z5',
      businessType: 'Regular',
      assessmentYear: 'AY_2025_26',
    },
    financialData: {
      businessIncome: {
        type: 'PRESUMPTIVE_44AD',
        grossReceipts: 18000000,
        digitalReceipts: 17000000,
      },
      houseProperty: [{ type: 'SELF_OCCUPIED', homeLoanInterest: 120000 }],
      deductions: [
        { section: '80C', description: 'PPF Contribution', amount: 100000 },
        { section: '80D', description: 'Health Insurance Premium', amount: 25000 },
        { section: '24b', description: 'Home Loan Interest', amount: 120000 },
      ],
      tds: 0,
      advanceTaxPaid: 200000,
      filingDate: '2025-07-31',
      dueDate: '2025-07-31',
    },
    correctAnswers: {
      incomeHeads: ['BUSINESS', 'HOUSE_PROPERTY'],
      deductionClassification: {
        'PPF Contribution': '80C',
        'Health Insurance Premium': '80D',
        'Home Loan Interest': '24b',
      },
      recommendedRegime: 'OLD',
      taxLiability: { old: 245000, new: 260200 },
      taxableIncome: { old: 1205000, new: 1360000 },
      totalDeductions: 245000,
      compliance: { interest234A: 0, interest234B: 0, interest234C: 0, penalty234F: 0 },
    },
    assessmentRubric: {
      steps: [
        { name: 'Income Head Identification', maxMarks: 10, description: 'Business + House Property' },
        { name: '44AD Eligibility', maxMarks: 15, description: 'Turnover ≤ ₹3Cr (digital > 95%) → eligible' },
        { name: 'Presumptive Income', maxMarks: 15, description: '6% on ₹1.7Cr digital + 8% on ₹10L cash = ₹11L' },
        { name: 'House Property', maxMarks: 10, description: 'Self-occupied, 24(b) interest ₹1.2L' },
        { name: 'Deductions', maxMarks: 15, description: '80C ₹1L, 80D ₹25K, 24(b) ₹1.2L' },
        { name: 'Regime Selection', maxMarks: 10, description: 'Old regime better with deductions' },
        { name: 'Advance Tax', maxMarks: 10, description: '44AD: 100% by 15th March. Paid ₹2L — check adequacy' },
        { name: 'Tax Computation', maxMarks: 15, description: 'Tax on ₹12.05L old regime + cess' },
      ],
    },
    estimatedTime: 30,
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // TIER 4: HARD (ITR-3 + GST, notices, ITC reconciliation)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    tier: 4,
    title: 'Trading Business with GST — GSTR-1 & 3B Filing',
    category: 'COMBINED',
    narrative: 'Amit Traders (Prop: Amit Singh), 40, is a registered regular GST dealer in Maharashtra dealing in wholesale electronics. Turnover FY 2024-25: ₹85,00,000. He needs to file GSTR-1 and GSTR-3B for March 2025. Outward supplies: B2B sales ₹60,00,000 (18% GST), B2C sales ₹25,00,000 (18% GST, all intra-state). Inward supplies: ₹55,00,000 (18% GST, intra-state), of which ₹5,00,000 is for motor vehicle (not eligible ITC under 17(5)). ITC opening: CGST ₹45,000, SGST ₹45,000. TDS deducted by govt dept: ₹15,000. He also needs to file ITR-3 with business income of ₹18,50,000 (regular P&L, not presumptive). Advance tax paid: ₹2,00,000. Filed ITR on 20th August 2025.',
    clientDetails: {
      name: 'Amit Traders (Amit Singh)',
      pan: 'XYZAT9012M',
      age: 40,
      occupation: 'Wholesale Electronics Trader',
      itrFormType: 'ITR-3',
      isGstRegistered: true,
      gstin: '27XYZAT9012M1Z5',
      businessType: 'Regular',
      assessmentYear: 'AY_2025_26',
    },
    financialData: {
      businessIncome: {
        type: 'REGULAR',
        netProfit: 1850000,
      },
      houseProperty: [{ type: 'SELF_OCCUPIED', homeLoanInterest: 45000 }],
      capitalGains: [
        { assetType: 'EQUITY', purchasePrice: 500000, salePrice: 625000, purchaseDate: '2022-01-15', saleDate: '2024-12-10', type: 'LTCG' },
      ],
      otherSources: { fdInterest: 25000, savingsInterest: 5000, dividends: 0, other: 0 },
      deductions: [
        { section: '80C', description: 'PPF + Life Insurance', amount: 100000 },
        { section: '80D', description: 'Health Insurance', amount: 25000 },
        { section: '24b', description: 'Home Loan Interest', amount: 45000 },
      ],
      gst: {
        outwardSupplies: [
          { description: 'B2B Electronics Sale', hsn: '8471', quantity: 100, unitPrice: 60000, gstRate: 18, isInterState: false, supplyType: 'B2B' },
          { description: 'B2C Electronics Sale', hsn: '8471', quantity: 50, unitPrice: 50000, gstRate: 18, isInterState: false, supplyType: 'B2C' },
        ],
        inwardSupplies: [
          { description: 'Electronics Purchase (eligible)', hsn: '8471', quantity: 200, unitPrice: 25000, gstRate: 18, isInterState: false, itcEligible: true },
          { description: 'Motor Vehicle Purchase (ineligible)', hsn: '8703', quantity: 1, unitPrice: 500000, gstRate: 18, isInterState: false, itcEligible: false },
        ],
        itcOpening: { cgst: 45000, sgst: 45000, igst: 0 },
        tdsDeducted: 15000,
      },
      tds: 95000,
      advanceTaxPaid: 200000,
      filingDate: '2025-08-20',
      dueDate: '2025-07-31',
    },
    correctAnswers: {
      incomeHeads: ['BUSINESS', 'HOUSE_PROPERTY', 'CAPITAL_GAINS', 'OTHER_SOURCES'],
      deductionClassification: {
        'PPF + Life Insurance': '80C',
        'Health Insurance': '80D',
        'Home Loan Interest': '24b',
      },
      recommendedRegime: 'OLD',
      taxLiability: { old: 398200, new: 421400 },
      taxableIncome: { old: 1985000, new: 2100000 },
      totalDeductions: 170000,
      compliance: { interest234A: 4200, interest234B: 0, interest234C: 0, penalty234F: 5000 },
      gst: {
        totalOutputTax: 1530000,
        totalInputTax: 990000,
        netTaxLiability: 450000,
        itcCarriedForward: 0,
      },
    },
    assessmentRubric: {
      steps: [
        { name: 'GSTR-1: B2B Supplies', maxMarks: 10, description: 'Report B2B sales ₹60L at 18% GST' },
        { name: 'GSTR-1: B2C Supplies', maxMarks: 10, description: 'Report B2C sales ₹25L at 18% GST (intra-state)' },
        { name: 'GSTR-3B: Output Tax', maxMarks: 10, description: 'Total output tax: CGST ₹7.65L + SGST ₹7.65L = ₹15.3L' },
        { name: 'ITC Eligibility — 17(5)', maxMarks: 15, description: 'Block motor vehicle ITC ₹90K (ineligible under 17(5))' },
        { name: 'ITC Calculation', maxMarks: 10, description: 'Eligible ITC: ₹9.9L - ₹90K = ₹9L + opening ₹90K = ₹9.9L' },
        { name: 'Net GST Liability', maxMarks: 10, description: 'Output ₹15.3L - ITC ₹9.9L - TDS ₹15K = ₹5.25L' },
        { name: 'ITR Income Heads', maxMarks: 5, description: 'Business + HP + CG + OS' },
        { name: 'Business Income', maxMarks: 10, description: 'Regular P&L, net profit ₹18.5L' },
        { name: 'Capital Gains', maxMarks: 10, description: 'LTCG equity ₹1.25L, exemption, 12.5% on balance' },
        { name: 'Tax + Compliance', maxMarks: 10, description: 'Tax computation + §234A + §234F (late filing)' },
      ],
    },
    notices: [
      {
        type: 'GST_MISMATCH',
        description: 'GST Notice — GSTR-3B vs GSTR-1 mismatch detected for March 2025. GSTR-1 shows total taxable value ₹85,00,000 but GSTR-3B shows ₹82,00,000.',
        data: { gstr1Total: 8500000, gstr3bTotal: 8200000, difference: 300000 },
        correctResponse: 'Acknowledge the mismatch. GSTR-1 total taxable value is ₹85,00,000 (B2B ₹60L + B2C ₹25L). The GSTR-3B was incorrectly reported as ₹82,00,000. File a revised GSTR-3B with corrected taxable value of ₹85,00,000 and additional output tax liability of ₹54,000 (18% of ₹3,00,000) along with applicable interest.',
        dueDate: '2025-05-10',
      },
    ],
    estimatedTime: 45,
  },
  {
    tier: 4,
    title: 'Consultancy Firm — GST with RCM and ITC Reversal',
    category: 'COMBINED',
    narrative: 'ProConsult Services LLP is a management consultancy firm in Bangalore with GST registration. For Q4 FY 2024-25 (Jan-Mar 2025), they need to file GSTR-1 and GSTR-3B. Outward supplies: Consultancy services ₹40,00,000 (18% GST, all B2B intra-state). They also received services from a GTA (Goods Transport Agency) worth ₹2,00,000 under RCM. Inward supplies: ₹25,00,000 (18% GST, intra-state), of which ₹3,00,000 for staff welfare (ineligible under 17(5)). ITC opening: CGST ₹80,000, SGST ₹80,000. For ITR: Business income ₹22,00,000 (firm), advance tax paid ₹3,50,000. Filed on 15th September 2025.',
    clientDetails: {
      name: 'ProConsult Services LLP',
      pan: 'PQRST7890P',
      age: 0,
      occupation: 'Management Consultancy',
      itrFormType: 'ITR-5',
      isGstRegistered: true,
      gstin: '29PQRST7890P1Z2',
      businessType: 'LLP',
      assessmentYear: 'AY_2025_26',
    },
    financialData: {
      businessIncome: { type: 'REGULAR', netProfit: 2200000 },
      otherSources: { fdInterest: 50000, savingsInterest: 8000, dividends: 15000, other: 0 },
      deductions: [],
      gst: {
        outwardSupplies: [
          { description: 'Management Consultancy (B2B)', hsn: '9983', quantity: 1, unitPrice: 4000000, gstRate: 18, isInterState: false, supplyType: 'B2B' },
        ],
        inwardSupplies: [
          { description: 'Office Supplies (eligible)', hsn: '4820', quantity: 100, unitPrice: 22000, gstRate: 18, isInterState: false, itcEligible: true },
          { description: 'Staff Welfare (ineligible 17(5))', hsn: '2106', quantity: 50, unitPrice: 6000, gstRate: 18, isInterState: false, itcEligible: false },
          { description: 'GTA Services (RCM)', hsn: '9965', quantity: 1, unitPrice: 200000, gstRate: 18, isInterState: false, itcEligible: true, isReverseCharge: true },
        ],
        itcOpening: { cgst: 80000, sgst: 80000, igst: 0 },
        tdsDeducted: 0,
      },
      tds: 520000,
      advanceTaxPaid: 350000,
      filingDate: '2025-09-15',
      dueDate: '2025-07-31',
    },
    correctAnswers: {
      incomeHeads: ['BUSINESS', 'OTHER_SOURCES'],
      deductionClassification: {},
      recommendedRegime: 'NEW',
      taxLiability: { old: 648000, new: 630000 },
      taxableIncome: { old: 2273000, new: 2253000 },
      totalDeductions: 0,
      compliance: { interest234A: 12600, interest234B: 0, interest234C: 0, penalty234F: 10000 },
      gst: {
        totalOutputTax: 720000,
        totalInputTax: 396000,
        netTaxLiability: 176000,
        itcCarriedForward: 0,
      },
    },
    assessmentRubric: {
      steps: [
        { name: 'GSTR-1: B2B Consultancy', maxMarks: 10, description: 'Report ₹40L consultancy at 18% GST' },
        { name: 'RCM — GTA Services', maxMarks: 15, description: 'Identify RCM on GTA ₹2L, pay ₹36K in cash, claim ITC' },
        { name: 'ITC — 17(5) Blocked', maxMarks: 15, description: 'Block staff welfare ITC ₹54K under 17(5)' },
        { name: 'ITC Calculation', maxMarks: 10, description: 'Eligible: ₹4.5L - ₹54K + RCM ₹36K + opening ₹1.6L = ₹5.92L' },
        { name: 'Net GST Liability', maxMarks: 10, description: 'Output ₹7.2L - ITC ₹5.44L = ₹1.76L (RCM paid separately in cash)' },
        { name: 'ITR — Firm Taxation', maxMarks: 15, description: 'LLP taxed at 30% + cess, new regime for firms' },
        { name: 'Compliance — Late Filing', maxMarks: 15, description: '§234A (filed 15-Sep) + §234F ₹10K (after 31-Dec threshold not met, filed before Dec)' },
        { name: 'Advance Tax', maxMarks: 10, description: 'Check if ₹3.5L advance tax meets 90% threshold' },
      ],
    },
    notices: [
      {
        type: 'DEMAND_156',
        description: 'Demand notice under Section 156 — Additional tax demand of ₹1,20,000 due to under-reporting of consultancy income.',
        data: { demandAmount: 120000, reason: 'Income from international consultancy not reported', dueDate: '2025-10-30' },
        correctResponse: 'Review the demand notice. The international consultancy income of ₹6,66,667 (gross) was omitted from the return. File a revised return under Section 139(5) including the international income. The additional tax liability of ₹1,20,000 is accepted. Request for installment payment or waiver of penalty under Section 273A.',
        dueDate: '2025-10-30',
      },
    ],
    estimatedTime: 45,
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // TIER 5: EXPERT (ITR-6 + GST + Compliance + multiple notices + loss setoff)
  // ═══════════════════════════════════════════════════════════════════════════
  {
    tier: 5,
    title: 'Pvt Ltd Company — Full Compliance with Loss Setoff',
    category: 'COMBINED',
    narrative: 'TechCorp India Pvt Ltd is a technology company in Bangalore. For FY 2024-25: Revenue ₹2,50,00,000, Expenses ₹1,98,00,000 (including depreciation ₹35,00,000). Net profit ₹52,00,000. They have LTCG from equity sale: ₹4,50,000 (sold after 2 years). Brought forward losses: Non-speculative business loss ₹12,00,000 (from FY 2022-23), STCG loss ₹3,00,000 (from FY 2023-24). They also have GST: Annual turnover ₹2,50,00,000, need to file GSTR-9 (annual return) and GSTR-9C (reconciliation, turnover > ₹5Cr). GST output tax for the year: ₹45,00,000, ITC available: ₹32,04,000. TDS: ₹5,20,000, Advance tax: ₹8,00,000. They filed the ITR on 15th November 2025 (due date for companies: 31st October 2025). They received a notice under Section 143(2) for scrutiny.',
    clientDetails: {
      name: 'TechCorp India Pvt Ltd',
      pan: 'PQRST7890P',
      age: 0,
      occupation: 'Technology Company',
      itrFormType: 'ITR-6',
      isGstRegistered: true,
      gstin: '29PQRST7890P1Z2',
      businessType: 'Pvt Ltd Company',
      assessmentYear: 'AY_2025_26',
    },
    financialData: {
      businessIncome: { type: 'REGULAR', netProfit: 5200000 },
      capitalGains: [
        { assetType: 'EQUITY', purchasePrice: 3000000, salePrice: 3450000, purchaseDate: '2022-06-15', saleDate: '2024-11-20', type: 'LTCG' },
      ],
      otherSources: { fdInterest: 120000, savingsInterest: 15000, dividends: 80000, other: 0 },
      deductions: [],
      gst: {
        outwardSupplies: [
          { description: 'IT Services (B2B)', hsn: '9983', quantity: 1, unitPrice: 200000000, gstRate: 18, isInterState: false, supplyType: 'B2B' },
          { description: 'Software Products (B2C)', hsn: '8523', quantity: 500, unitPrice: 100000, gstRate: 18, isInterState: false, supplyType: 'B2C' },
        ],
        inwardSupplies: [],
        itcOpening: { cgst: 0, sgst: 0, igst: 0 },
        tdsDeducted: 0,
      },
      tds: 520000,
      advanceTaxPaid: 800000,
      filingDate: '2025-11-15',
      dueDate: '2025-10-31',
    },
    correctAnswers: {
      incomeHeads: ['BUSINESS', 'CAPITAL_GAINS', 'OTHER_SOURCES'],
      deductionClassification: {},
      recommendedRegime: 'NEW',
      taxLiability: { old: 1882000, new: 1882000 },
      taxableIncome: { old: 5250000, new: 5250000 },
      totalDeductions: 0,
      compliance: { interest234A: 15700, interest234B: 0, interest234C: 0, penalty234F: 10000 },
      gst: {
        totalOutputTax: 4500000,
        totalInputTax: 3204000,
        netTaxLiability: 1296000,
        itcCarriedForward: 0,
      },
    },
    assessmentRubric: {
      steps: [
        { name: 'Company Tax — Rate', maxMarks: 10, description: '30% base rate + cess, no regime choice for companies (new is default)' },
        { name: 'Loss Setoff — Business', maxMarks: 15, description: 'Set off ₹12L BFL business loss against current business income ₹52L' },
        { name: 'Loss Setoff — STCG', maxMarks: 10, description: 'Set off ₹3L STCG loss against current STCG (if any equity STCG)' },
        { name: 'Capital Gains — LTCG Equity', maxMarks: 10, description: 'LTCG ₹4.5L, exemption ₹1.25L, 12.5% on ₹3.25L = ₹40,625' },
        { name: 'Dividend Income', maxMarks: 5, description: 'Dividend taxable at 30% (company rate), no DDT' },
        { name: 'GST — GSTR-9 Annual Return', maxMarks: 15, description: 'Consolidate 12 months of GSTR-1/3B data' },
        { name: 'GST — GSTR-9C Reconciliation', maxMarks: 15, description: 'Reconcile audited turnover vs GSTR-9 turnover' },
        { name: 'Compliance — Late Filing', maxMarks: 10, description: '§234A (filed 15-Nov, due 31-Oct) + §234F ₹10K' },
        { name: 'Scrutiny Notice Response', maxMarks: 10, description: 'Respond to §143(2) scrutiny with supporting documents' },
      ],
    },
    notices: [
      {
        type: 'INTIMATION_143_1',
        description: 'Intimation under Section 143(1) — Loss setoff claimed exceeds available brought forward losses as per CPC records.',
        data: { mismatchFields: ['Brought Forward Loss — Business'], claimedLoss: 1500000, availableLoss: 1200000, difference: 300000 },
        correctResponse: 'Acknowledge the intimation. The correct brought forward business loss is ₹12,00,000 (not ₹15,00,000 as claimed). The excess claim of ₹3,00,000 has increased the tax liability. Accept the adjustment made by CPC and pay the additional demand of ₹93,000 (₹3L × 30% + 4% cess) within 30 days.',
        dueDate: '2025-12-15',
      },
      {
        type: 'DEMAND_156',
        description: 'Demand notice under Section 156 — Additional tax demand of ₹2,45,000 due to disallowance of certain expenses under Section 37(2A).',
        data: { demandAmount: 245000, reason: 'Expenditure on advertisement in a publication owned by a political party disallowed under 37(2A)', dueDate: '2025-12-30' },
        correctResponse: 'Review the demand. The advertisement expenditure of ₹8,16,667 in a publication owned by a political party is disallowed under Section 37(2A). Accept the disallowance and pay the additional demand of ₹2,45,000 (₹8.17L × 30% + cess) within 30 days. Ensure no such expenditure is claimed in future returns.',
        dueDate: '2025-12-30',
      },
    ],
    estimatedTime: 60,
  },
  {
    tier: 5,
    title: 'Manufacturing Company — GST Audit + Multiple Notices',
    category: 'COMBINED',
    narrative: 'Bharat Manufacturing Pvt Ltd is a steel manufacturing company in Maharashtra. FY 2024-25: Revenue ₹15,00,00,000, Expenses ₹11,80,00,000 (including depreciation ₹85,00,000). Net profit ₹3,20,00,000. Brought forward: House property loss ₹2,50,000 (FY 2023-24), Non-speculative business loss ₹8,00,000 (FY 2021-22, last year of carry forward). GST: Annual turnover ₹15Cr, output tax ₹27,00,000, ITC ₹19,20,000. During the year, ITC of ₹4,50,000 was reversed for blocked credits (motor vehicles, food for staff). TDS: ₹1,80,000, Advance tax: ₹6,50,000. Filed ITR on 20th November 2025 (due: 31st October). Received scrutiny notice under 143(2) and a notice for GST ITC reversal discrepancy.',
    clientDetails: {
      name: 'Bharat Manufacturing Pvt Ltd',
      pan: 'ABCBM1234C',
      age: 0,
      occupation: 'Steel Manufacturing',
      itrFormType: 'ITR-6',
      isGstRegistered: true,
      gstin: '27ABCBM1234C1Z5',
      businessType: 'Pvt Ltd Company',
      assessmentYear: 'AY_2025_26',
    },
    financialData: {
      businessIncome: { type: 'REGULAR', netProfit: 3200000 },
      houseProperty: [{ type: 'LET_OUT', annualRent: 600000, municipalTax: 60000, homeLoanInterest: 850000 }],
      otherSources: { fdInterest: 200000, savingsInterest: 25000, dividends: 100000, other: 0 },
      deductions: [],
      gst: {
        outwardSupplies: [
          { description: 'Steel Products (B2B)', hsn: '7208', quantity: 5000, unitPrice: 30000, gstRate: 18, isInterState: false, supplyType: 'B2B' },
        ],
        inwardSupplies: [],
        itcOpening: { cgst: 0, sgst: 0, igst: 0 },
        tdsDeducted: 0,
      },
      tds: 180000,
      advanceTaxPaid: 650000,
      filingDate: '2025-11-20',
      dueDate: '2025-10-31',
    },
    correctAnswers: {
      incomeHeads: ['BUSINESS', 'HOUSE_PROPERTY', 'OTHER_SOURCES'],
      deductionClassification: {},
      recommendedRegime: 'NEW',
      taxLiability: { old: 1085000, new: 1085000 },
      taxableIncome: { old: 3610000, new: 3610000 },
      totalDeductions: 0,
      compliance: { interest234A: 10850, interest234B: 0, interest234C: 0, penalty234F: 10000 },
      gst: {
        totalOutputTax: 2700000,
        totalInputTax: 1920000,
        netTaxLiability: 780000,
        itcCarriedForward: 0,
      },
    },
    assessmentRubric: {
      steps: [
        { name: 'Company Tax Rate', maxMarks: 10, description: '30% + 4% cess on company income' },
        { name: 'Loss Setoff — Business (Last Year)', maxMarks: 15, description: '₹8L BFL business loss — 8th year, last chance to set off' },
        { name: 'Loss Setoff — House Property', maxMarks: 10, description: '₹2.5L HP loss set off against business income' },
        { name: 'House Property — Let Out', maxMarks: 10, description: 'GAV, municipal tax, 30% std deduction, full interest' },
        { name: 'GST — ITC Reversal 17(5)', maxMarks: 15, description: '₹4.5L ITC reversed for motor vehicles + food (blocked credits)' },
        { name: 'GST — GSTR-9 + 9C', maxMarks: 15, description: 'Annual return + reconciliation (turnover > ₹5Cr → 9C mandatory)' },
        { name: 'Compliance — Late Filing', maxMarks: 10, description: '§234A (20-Nov vs 31-Oct due) + §234F ₹10K' },
        { name: 'Scrutiny Notice 143(2)', maxMarks: 10, description: 'Respond with books of accounts, depreciation schedule, ITC reversal details' },
        { name: 'GST ITC Reversal Notice', maxMarks: 5, description: 'Justify ITC reversal with 17(5) blocked credit details' },
      ],
    },
    notices: [
      {
        type: 'INTIMATION_143_1',
        description: 'Scrutiny notice under Section 143(2) — Return selected for scrutiny. Required to produce books of accounts, depreciation schedule, and GST ITC reconciliation.',
        data: { scrutinyType: '143(2)', reasons: ['Large ITC reversal', 'Brought forward loss claim in last year', 'Depreciation claim verification'] },
        correctResponse: 'Comply with the scrutiny notice by producing: (1) Books of accounts with P&L and Balance Sheet, (2) Depreciation schedule as per Section 32 with WDV method, (3) GST ITC reconciliation showing ₹4.5L reversal under Section 17(5) for motor vehicles and food expenses, (4) Proof of brought forward losses with prior year returns. Engage a CA for representation before the Assessing Officer.',
        dueDate: '2025-12-20',
      },
      {
        type: 'GST_MISMATCH',
        description: 'GST Notice — ITC reversal in GSTR-3B does not match with GSTR-2B auto-populated data. Discrepancy of ₹4,50,000 in reversed ITC.',
        data: { gstr3bReversed: 450000, gstr2bItc: 1920000, difference: 450000, reason: 'ITC reversed in 3B not reflected in 2B' },
        correctResponse: 'The ITC reversal of ₹4.5L is for blocked credits under Section 17(5) (motor vehicles and food for staff). These are ineligible credits that were initially claimed but reversed in GSTR-3B. GSTR-2B reflects all eligible ITC as per supplier filings. The reversal is correctly reported in Table 4(B)(1) of GSTR-3B. Provide the detailed breakup of blocked credits with invoice numbers and HSN codes to justify the reversal.',
        dueDate: '2025-12-10',
      },
    ],
    estimatedTime: 60,
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // TIER 3: MEDIUM — Additional Cases
  // ═══════════════════════════════════════════════════════════════════════════
  {
    tier: 3,
    title: 'Crypto Trader — Capital Gains from Virtual Digital Assets',
    category: 'ITR',
    narrative: 'Arjun Nair, 31, is a software engineer in Bengaluru earning ₹22,00,000 CTC. He actively traded cryptocurrencies in FY 2024-25. He bought Bitcoin for ₹5,00,000 and sold it for ₹8,50,000 (LTCG, held 18 months). He also did intraday crypto trades with net profit of ₹1,20,000 (STCG). He invested ₹1,50,000 in 80C (ELSS + PPF), paid ₹30,000 health insurance, and has ₹45,000 FD interest. TDS: ₹2,10,000 (including 1% TDS on crypto transfer). File ITR-2 with Schedule VDA for AY 2025-26. Filed on 25th July 2025.',
    clientDetails: {
      name: 'Arjun Nair',
      pan: 'MNOAN4567P',
      age: 31,
      occupation: 'Software Engineer & Crypto Trader',
      itrFormType: 'ITR-2',
      isGstRegistered: false,
      assessmentYear: 'AY_2025_26',
    },
    financialData: {
      salary: {
        annualCTC: 2200000,
        basicSalary: 1100000,
        hra: 150000,
        specialAllowance: 800000,
        bonus: 100000,
        lta: 50000,
        employerNPS: 0,
        epfContribution: 132000,
        professionalTax: 2400,
        tdsDeducted: 210000,
        rentPaid: 360000,
        isMetroCity: true,
      },
      capitalGains: [
        { assetType: 'CRYPTO_BTC', purchasePrice: 500000, salePrice: 850000, purchaseDate: '2023-06-15', saleDate: '2024-12-20', type: 'LTCG' },
        { assetType: 'CRYPTO_INTRADAY', purchasePrice: 0, salePrice: 120000, purchaseDate: '2024-04-01', saleDate: '2025-03-31', type: 'STCG' },
      ],
      otherSources: { fdInterest: 45000, savingsInterest: 10000, dividends: 15000, other: 0 },
      deductions: [
        { section: '80C', description: 'ELSS + PPF', amount: 150000 },
        { section: '80D', description: 'Health Insurance', amount: 30000 },
        { section: '80TTA', description: 'Savings Account Interest', amount: 10000 },
      ],
      tds: 210000,
      advanceTaxPaid: 50000,
      filingDate: '2025-07-25',
      dueDate: '2025-07-31',
    },
    correctAnswers: {
      incomeHeads: ['SALARY', 'CAPITAL_GAINS', 'OTHER_SOURCES'],
      deductionClassification: {
        'ELSS + PPF': '80C',
        'Health Insurance': '80D',
        'Savings Account Interest': '80TTA',
      },
      recommendedRegime: 'NEW',
      taxLiability: { old: 295400, new: 278200 },
      taxableIncome: { old: 2273600, new: 2375000 },
      totalDeductions: 190000,
      compliance: { interest234A: 0, interest234B: 0, interest234C: 0, penalty234F: 0 },
    },
    assessmentRubric: {
      steps: [
        { name: 'Income Head Identification', maxMarks: 10, description: 'Salary + Capital Gains (VDA) + Other Sources' },
        { name: 'VDA Classification — LTCG vs STCG', maxMarks: 15, description: 'Crypto held > 12 months → LTCG at 12.5%, intraday → STCG at 20%' },
        { name: 'Crypto Tax Rate', maxMarks: 15, description: 'LTCG on crypto: 12.5% (no indexation), STCG: 20% (Section 115BBH)' },
        { name: '1% TDS on Crypto Transfer', maxMarks: 10, description: 'Verify TDS deducted under Section 194S at 1% on crypto transfer' },
        { name: 'Salary Computation', maxMarks: 10, description: 'HRA exemption for Bengaluru metro, standard deduction' },
        { name: 'Deduction Classification', maxMarks: 15, description: '80C ₹1.5L, 80D ₹30K, 80TTA ₹10K' },
        { name: 'Regime Selection', maxMarks: 10, description: 'New regime better — fewer deductions available, lower slabs benefit' },
        { name: 'Tax Computation', maxMarks: 15, description: 'Slab tax + VDA tax at special rates + cess' },
      ],
    },
    notices: [
      {
        type: 'INTIMATION_143_1',
        description: 'Intimation under Section 143(1) — Crypto transactions reported in AIS but not fully reflected in ITR. CPC detected additional VDA transfers worth ₹2,50,000 not reported.',
        data: { mismatchFields: ['Schedule VDA — Additional Transactions'], reportedVDA: 470000, detectedVDA: 720000, difference: 250000 },
        correctResponse: 'Review the AIS data. The additional crypto transfers of ₹2,50,000 were intra-wallet transfers (not sales) and should not be taxable. However, the 1% TDS was deducted on these transfers. File a rectification under Section 154 clarifying that these were transfer transactions, not sale transactions, and the TDS can be claimed as credit.',
        dueDate: '2025-09-10',
      },
    ],
    estimatedTime: 35,
  },
  {
    tier: 3,
    title: 'Partnership Firm — Profit Distribution & Partner Taxation',
    category: 'ITR',
    narrative: 'Sharma & Verma Associates is a CA partnership firm in Delhi with 2 partners. For FY 2024-25: Gross professional receipts ₹85,00,000. Expenses (excluding partner remuneration): ₹35,00,000. Net profit before partner remuneration: ₹50,00,000. Partner remuneration paid: ₹6,00,000 to Sharma (working), ₹4,00,000 to Verma (working). Interest on capital @ 12%: ₹1,20,000 total. The firm filed ITR-5 on 31st October 2025. Each partner also needs to file ITR-3 individually. Partner Sharma has salary income of ₹0 (only firm income), and Verma has additional salary of ₹12,00,000 from a part-time teaching role.',
    clientDetails: {
      name: 'Sharma & Verma Associates (Partnership Firm)',
      pan: 'ABCSV1234F',
      age: 0,
      occupation: 'CA Partnership Firm',
      itrFormType: 'ITR-5',
      isGstRegistered: true,
      gstin: '07ABCSV1234F1Z2',
      businessType: 'Partnership',
      assessmentYear: 'AY_2025_26',
    },
    financialData: {
      businessIncome: {
        type: 'REGULAR',
        netProfit: 3880000,
        partnerRemuneration: 1000000,
        interestOnCapital: 120000,
      },
      otherSources: { fdInterest: 25000, savingsInterest: 5000, dividends: 0, other: 0 },
      deductions: [],
      tds: 0,
      advanceTaxPaid: 800000,
      filingDate: '2025-10-31',
      dueDate: '2025-10-31',
    },
    correctAnswers: {
      incomeHeads: ['BUSINESS', 'OTHER_SOURCES'],
      deductionClassification: {},
      recommendedRegime: 'NEW',
      taxLiability: { old: 1164000, new: 1164000 },
      taxableIncome: { old: 3905000, new: 3905000 },
      totalDeductions: 0,
      compliance: { interest234A: 0, interest234B: 0, interest234C: 0, penalty234F: 0 },
    },
    assessmentRubric: {
      steps: [
        { name: 'Firm Taxation — Rate', maxMarks: 10, description: 'Partnership firm taxed at 30% + cess (no regime choice)' },
        { name: 'Partner Remuneration — Limit Check', maxMarks: 15, description: 'Section 40(b): Remuneration limit = ₹1.5L + 90% of book profit > ₹3L (for ₹38.8L profit: ₹3,12,000 + 90% of ₹35.8L = ₹3,12,000 + ₹32,22,000 = ₹35,34,000. Paid ₹10L — within limit)' },
        { name: 'Interest on Capital — Limit', maxMarks: 10, description: 'Section 40(b): Interest @ 12% allowed (paid @ 12% — within limit)' },
        { name: 'Book Profit Calculation', maxMarks: 15, description: 'Net profit − partner remuneration − interest on capital = ₹38.8L − ₹10L − ₹1.2L = ₹27.6L' },
        { name: 'Firm Tax Computation', maxMarks: 15, description: '30% on ₹27.6L + 4% cess = ₹8,61,120' },
        { name: 'Partner Individual Taxation', maxMarks: 15, description: 'Sharma: Remuneration ₹6L + interest ₹60K taxable. Verma: Remuneration ₹4L + interest ₹60K + salary ₹12L taxable' },
        { name: 'Share of Profit — Exempt', maxMarks: 10, description: 'Share of profit exempt in partner hands under Section 10(2A)' },
        { name: 'Compliance', maxMarks: 10, description: 'Firm filed on time (31st Oct). Partners must file by 31st July' },
      ],
    },
    estimatedTime: 40,
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // TIER 4: HARD — Additional Cases
  // ═══════════════════════════════════════════════════════════════════════════
  {
    tier: 4,
    title: 'NRI Return — Foreign Income + Indian Rental + DTAA',
    category: 'ITR',
    narrative: 'Rajesh Iyer, 45, is a Non-Resident Indian (NRI) working as a Senior Vice President in a Singapore bank. He holds an Indian passport and has been an NRI for 6 years. For FY 2024-25, he has the following Indian income: Rental income from a Mumbai apartment ₹4,80,000 (municipal tax ₹48,000, home loan interest ₹1,20,000). FD interest from Indian bank ₹1,80,000 (TDS @ 30% = ₹54,000). Dividends from Indian stocks ₹35,000. He also earned ₹1,20,00,000 in Singapore (salary + bonus) which is NOT taxable in India. He wants to file ITR-2 to claim refund of excess TDS. He has a PAN and Aadhaar is linked. Filed on 15th August 2025.',
    clientDetails: {
      name: 'Rajesh Iyer (NRI)',
      pan: 'ABCRN1234I',
      age: 45,
      occupation: 'Banking Executive (NRI — Singapore)',
      itrFormType: 'ITR-2',
      isGstRegistered: false,
      assessmentYear: 'AY_2025_26',
    },
    financialData: {
      houseProperty: [
        { type: 'LET_OUT', annualRent: 480000, municipalTax: 48000, homeLoanInterest: 120000 },
      ],
      otherSources: { fdInterest: 180000, savingsInterest: 0, dividends: 35000, other: 0 },
      deductions: [
        { section: '80TTA', description: 'Savings Account Interest', amount: 0 },
      ],
      tds: 54000,
      advanceTaxPaid: 0,
      filingDate: '2025-08-15',
      dueDate: '2025-07-31',
    },
    correctAnswers: {
      incomeHeads: ['HOUSE_PROPERTY', 'OTHER_SOURCES'],
      deductionClassification: {},
      recommendedRegime: 'NEW',
      taxLiability: { old: 24600, new: 24600 },
      taxableIncome: { old: 247000, new: 247000 },
      totalDeductions: 0,
      compliance: { interest234A: 1200, interest234B: 0, interest234C: 0, penalty234F: 5000 },
    },
    assessmentRubric: {
      steps: [
        { name: 'Residential Status Determination', maxMarks: 15, description: 'NRI: < 60 days in India, < 120 days in preceding 4 years. Foreign income not taxable in India' },
        { name: 'Indian Income Identification', maxMarks: 10, description: 'Only Indian income taxable: House Property (rental) + Other Sources (FD interest, dividends)' },
        { name: 'House Property — Let Out', maxMarks: 15, description: 'GAV = ₹4.8L − ₹48K municipal tax = ₹4.32L. 30% standard deduction = ₹1.29.6K. Interest ₹1.2L. Net HP income = ₹1.82.4L' },
        { name: 'FD Interest — TDS at 30%', maxMarks: 10, description: 'TDS @ 30% on FD interest for NRI = ₹54,000. This is the maximum tax rate. Actual tax may be lower → refund' },
        { name: 'DTAA Consideration', maxMarks: 15, description: 'India-Singapore DTAA: Singapore income not taxable in India. No foreign tax credit needed since Indian income only' },
        { name: 'Tax Computation', maxMarks: 15, description: 'Total taxable income: ₹2.47L. Tax under new regime: ₹0 (below ₹3L exempt). Rebate 87A not applicable for NRI. Tax = ₹0' },
        { name: 'Refund Calculation', maxMarks: 10, description: 'TDS deducted ₹54,000, tax liability ₹0 → full refund of ₹54,000' },
        { name: 'Compliance — Late Filing', maxMarks: 10, description: '§234A ₹1,200 (15 days late) + §234F ₹5,000 penalty' },
      ],
    },
    notices: [
      {
        type: 'INTIMATION_143_1',
        description: 'Intimation under Section 143(1) — TDS credit mismatch. Form 26AS shows TDS of ₹54,000 but ITR claims refund of ₹54,000. CPC has processed the refund.',
        data: { tdsAsPer26AS: 54000, tdsClaimedInITR: 54000, refundProcessed: 54000, status: 'Refund Initiated' },
        correctResponse: 'The refund of ₹54,000 has been processed and will be credited to the bank account linked with PAN. Verify bank account details in the ITR. No further action required unless refund is not received within 45 days.',
        dueDate: '2025-10-15',
      },
    ],
    estimatedTime: 40,
  },
  {
    tier: 4,
    title: 'E-commerce Seller — GST + ITR with Marketplace TCS',
    category: 'COMBINED',
    narrative: 'Priya Sharma, 28, runs "EcoStyle" selling handmade products on Amazon, Flipkart, and her own website. FY 2024-25 turnover: ₹45,00,000 (₹30L via Amazon, ₹10L via Flipkart, ₹5L own website). All intra-state (Maharashtra). Amazon deducted TCS @ 1% = ₹30,000. Flipkart TCS @ 1% = ₹10,000. She is GST registered. She needs to file GSTR-1, GSTR-3B, and claim ITC on raw materials (₹3,00,000 at 18% = ₹54,000 ITC). For ITR: She opts for 44AD presumptive (turnover < ₹3Cr, 95% digital). Net profit per books: ₹12,00,000. Filed ITR-4 on 28th July 2025. She also paid ₹15,000 advance tax.',
    clientDetails: {
      name: 'Priya Sharma (EcoStyle)',
      pan: 'XYZPS5678Q',
      age: 28,
      occupation: 'E-commerce Seller',
      itrFormType: 'ITR-4',
      isGstRegistered: true,
      gstin: '27XYZPS5678Q1Z3',
      businessType: 'Proprietorship',
      assessmentYear: 'AY_2025_26',
    },
    financialData: {
      businessIncome: {
        type: 'PRESUMPTIVE_44AD',
        grossReceipts: 4500000,
        digitalReceipts: 4275000,
      },
      otherSources: { fdInterest: 15000, savingsInterest: 5000, dividends: 0, other: 0 },
      deductions: [
        { section: '80TTA', description: 'Savings Account Interest', amount: 5000 },
      ],
      gst: {
        outwardSupplies: [
          { description: 'Amazon Sales (B2C)', hsn: '6304', quantity: 5000, unitPrice: 60, gstRate: 18, isInterState: false, supplyType: 'B2C', marketplaceTCS: 30000 },
          { description: 'Flipkart Sales (B2C)', hsn: '6304', quantity: 2000, unitPrice: 50, gstRate: 18, isInterState: false, supplyType: 'B2C', marketplaceTCS: 10000 },
          { description: 'Own Website Sales (B2C)', hsn: '6304', quantity: 1000, unitPrice: 50, gstRate: 18, isInterState: false, supplyType: 'B2C' },
        ],
        inwardSupplies: [
          { description: 'Raw Materials (Cotton, Dyes)', hsn: '5203', quantity: 500, unitPrice: 3000, gstRate: 18, isInterState: false, itcEligible: true },
        ],
        itcOpening: { cgst: 0, sgst: 0, igst: 0 },
        tdsDeducted: 0,
        marketplaceTCS: 40000,
      },
      tds: 0,
      advanceTaxPaid: 15000,
      filingDate: '2025-07-28',
      dueDate: '2025-07-31',
    },
    correctAnswers: {
      incomeHeads: ['BUSINESS', 'OTHER_SOURCES'],
      deductionClassification: {
        'Savings Account Interest': '80TTA',
      },
      recommendedRegime: 'NEW',
      taxLiability: { old: 92000, new: 88000 },
      taxableIncome: { old: 895000, new: 905000 },
      totalDeductions: 5000,
      compliance: { interest234A: 0, interest234B: 0, interest234C: 0, penalty234F: 0 },
      gst: {
        totalOutputTax: 810000,
        totalInputTax: 54000,
        netTaxLiability: 756000,
        itcCarriedForward: 0,
      },
    },
    assessmentRubric: {
      steps: [
        { name: 'E-commerce TCS Understanding', maxMarks: 15, description: 'Marketplaces (Amazon/Flipkart) deduct TCS @ 1% under Section 52. TCS is not tax liability but credit' },
        { name: 'GSTR-1 — Marketplace Supplies', maxMarks: 10, description: 'Report all supplies including marketplace-collected TCS in GSTR-1' },
        { name: 'GSTR-3B — Output Tax', maxMarks: 10, description: 'Total output tax: 18% on ₹45L = ₹8.1L (CGST ₹4.05L + SGST ₹4.05L)' },
        { name: 'ITC on Raw Materials', maxMarks: 10, description: 'ITC: ₹54,000 (18% on ₹3L raw materials). Claim in GSTR-3B' },
        { name: 'TCS Credit Utilization', maxMarks: 15, description: 'TCS ₹40K from marketplaces can be used to offset GST liability. Net GST payable: ₹8.1L − ₹54K ITC − ₹40K TCS = ₹7.16L' },
        { name: '44AD Presumptive — Eligibility', maxMarks: 10, description: 'Turnover ₹45L < ₹3Cr, digital > 95% → eligible. Rate: 6% on digital, 8% on cash' },
        { name: 'Presumptive Income Calculation', maxMarks: 10, description: '6% on ₹42.75L digital + 8% on ₹2.25L cash = ₹2.56.5L + ₹18K = ₹2.74.5L. But she declared ₹12L net profit (higher than presumptive — allowed)' },
        { name: 'ITR Tax + Compliance', maxMarks: 10, description: 'Tax on ₹9.05L new regime + cess. Filed on time' },
        { name: 'TCS Reconciliation', maxMarks: 10, description: 'Reconcile TCS in GSTR-2A/2B with marketplace TCS certificates' },
      ],
    },
    notices: [
      {
        type: 'GST_MISMATCH',
        description: 'GST Notice — TCS as per GSTR-2B (₹38,000) does not match with TCS claimed in GSTR-3B (₹40,000). Discrepancy of ₹2,000.',
        data: { gstr2bTCS: 38000, gstr3bTCS: 40000, difference: 2000, reason: 'Amazon TCS for one invoice not reflected in 2B' },
        correctResponse: 'The discrepancy of ₹2,000 is because Amazon filed GSTR-8 late for one invoice in March 2025. The TCS of ₹2,000 will reflect in next period GSTR-2B. Adjust the TCS claim in next month GSTR-3B. No penalty applicable as this is a timing difference.',
        dueDate: '2025-08-15',
      },
    ],
    estimatedTime: 45,
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // TIER 5: EXPERT — Additional Cases
  // ═══════════════════════════════════════════════════════════════════════════
  {
    tier: 5,
    title: 'Listed Company — MAT, Dividend Distribution, & Scrutiny Defense',
    category: 'COMBINED',
    narrative: 'GreenTech Industries Ltd is a listed company on NSE. FY 2024-25: Revenue ₹50,00,00,000, Expenses ₹42,00,00,000 (including depreciation ₹6,00,00,000). Book profit ₹8,00,00,000. Normal tax computation: Taxable income ₹7,50,00,000 (after adjustments). MAT computation: Book profit ₹8,00,00,000. The company declared dividend of ₹2,00,00,000. TDS on dividend u/s 194: ₹10,00,000. GST: Annual turnover ₹50Cr, output tax ₹9,00,00,000, ITC ₹6,50,00,000. They filed ITR-6 on 30th October 2025 (due: 31st Oct). Received scrutiny notice under 143(2) for depreciation verification.',
    clientDetails: {
      name: 'GreenTech Industries Ltd',
      pan: 'AABCG1234L',
      age: 0,
      occupation: 'Listed Manufacturing Company',
      itrFormType: 'ITR-6',
      isGstRegistered: true,
      gstin: '27AABCG1234L1Z9',
      businessType: 'Listed Company',
      assessmentYear: 'AY_2025_26',
    },
    financialData: {
      businessIncome: { type: 'REGULAR', netProfit: 8000000 },
      otherSources: { fdInterest: 500000, savingsInterest: 50000, dividends: 0, other: 0 },
      deductions: [],
      gst: {
        outwardSupplies: [
          { description: 'Green Tech Products (B2B)', hsn: '8471', quantity: 10000, unitPrice: 40000, gstRate: 18, isInterState: false, supplyType: 'B2B' },
        ],
        inwardSupplies: [],
        itcOpening: { cgst: 200000, sgst: 200000, igst: 0 },
        tdsDeducted: 0,
      },
      tds: 1000000,
      advanceTaxPaid: 2500000,
      filingDate: '2025-10-30',
      dueDate: '2025-10-31',
    },
    correctAnswers: {
      incomeHeads: ['BUSINESS', 'OTHER_SOURCES'],
      deductionClassification: {},
      recommendedRegime: 'NEW',
      taxLiability: { old: 2340000, new: 2340000 },
      taxableIncome: { old: 7500000, new: 7500000 },
      totalDeductions: 0,
      compliance: { interest234A: 0, interest234B: 0, interest234C: 0, penalty234F: 0 },
      gst: {
        totalOutputTax: 9000000,
        totalInputTax: 6500000,
        netTaxLiability: 2100000,
        itcCarriedForward: 0,
      },
    },
    assessmentRubric: {
      steps: [
        { name: 'Company Tax — Rate', maxMarks: 10, description: 'Listed company: 25% (turnover < ₹400Cr) + 4% cess = 26%' },
        { name: 'MAT Computation — 115JB', maxMarks: 15, description: '15% of book profit ₹8L × 15% = ₹1.2Cr + cess = ₹1.248Cr. Normal tax: ₹7.5L × 25% + cess = ₹1.95Cr. Pay higher (normal tax)' },
        { name: 'MAT Credit — 115JAA', maxMarks: 10, description: 'No MAT credit this year (normal tax > MAT). MAT credit from previous years if any can be utilized' },
        { name: 'Dividend Distribution Tax (DDT)', maxMarks: 15, description: 'DDT abolished. Dividend taxable in shareholders hands. Company must deduct TDS @ 10% if dividend > ₹5,000 per shareholder' },
        { name: 'Depreciation Schedule — Section 32', maxMarks: 15, description: 'Verify WDV method, rates: Plant 15%, Building 10%, Furniture 10%, Computers 40%. Additional depreciation 20% for new plant' },
        { name: 'GST — GSTR-9 + 9C', maxMarks: 15, description: 'Turnover > ₹5Cr → GSTR-9 + GSTR-9C mandatory. Reconcile with audited financials' },
        { name: 'Advance Tax — 90% Threshold', maxMarks: 10, description: 'Advance tax ₹25L vs total tax ₹23.4L → 106% paid → no interest u/s 234C' },
        { name: 'Scrutiny Notice 143(2) Response', maxMarks: 10, description: 'Produce depreciation schedule, fixed asset register, invoices for new assets, board resolution for dividend' },
      ],
    },
    notices: [
      {
        type: 'INTIMATION_143_1',
        description: 'Scrutiny notice under Section 143(2) — Return selected for limited scrutiny. Focus: Depreciation claim of ₹6,00,00,000 and additional depreciation claimed on new plant & machinery.',
        data: { scrutinyType: '143(2)', reasons: ['Depreciation verification — additional depreciation claim', 'Fixed asset register reconciliation'], dueDate: '2025-12-20' },
        correctResponse: 'Comply with scrutiny notice by producing: (1) Fixed Asset Register with opening WDV, additions, deletions, depreciation for each asset class, (2) Invoices for new plant & machinery claiming additional depreciation under Section 32(1)(iia), (3) Board resolution approving dividend declaration, (4) Form 26AS reconciliation for TDS on dividend. Engage CA for representation.',
        dueDate: '2025-12-20',
      },
      {
        type: 'GST_MISMATCH',
        description: 'GST Notice — ITC reconciliation discrepancy. GSTR-2B ITC: ₹6,20,00,000 vs ITC claimed in GSTR-3B: ₹6,50,00,000. Excess ITC claim of ₹30,00,000.',
        data: { gstr2bItc: 6200000, gstr3bItc: 6500000, difference: 300000, reason: 'ITC claimed on invoices where supplier has not filed GSTR-1' },
        correctResponse: 'The excess ITC of ₹30,00,000 is claimed on invoices from suppliers who have not filed their GSTR-1 for March 2025. Under Rule 36(4), ITC can only be claimed to the extent of GSTR-2B. Reverse the excess ITC of ₹30,00,000 in next month GSTR-3B Table 4(B)(1). Follow up with suppliers to file their returns. Claim the ITC in subsequent period when it reflects in GSTR-2B.',
        dueDate: '2025-12-15',
      },
    ],
    estimatedTime: 60,
  },
  {
    tier: 5,
    title: 'Startup — ESOP Taxation, Loss Carry-Forward & Section 80-IAC',
    category: 'COMBINED',
    narrative: 'TechFlow Solutions Pvt Ltd is a DPIIT-recognized startup incorporated in 2019. FY 2024-25: Revenue ₹12,00,00,000, Expenses ₹14,50,00,000 (including ESOP expense ₹1,50,00,000, R&D ₹3,00,00,000). Net loss: ₹2,50,00,000. Brought forward losses: ₹4,00,00,000 (from FY 2021-22, FY 2022-23, FY 2023-24). The company claims Section 80-IAC deduction (100% of profits for 3 consecutive years out of first 10 years). ESOPs were granted to 20 employees, with ₹80,00,000 vesting this year (TDS u/s 192 not applicable as employees are not on company payroll for ESOP — taxed as perquisite). GST: Turnover ₹12Cr, output tax ₹2,16,00,000, ITC ₹1,80,00,000. Filed ITR-6 on 28th October 2025.',
    clientDetails: {
      name: 'TechFlow Solutions Pvt Ltd',
      pan: 'AABCT5678R',
      age: 0,
      occupation: 'DPIIT-Recognized Tech Startup',
      itrFormType: 'ITR-6',
      isGstRegistered: true,
      gstin: '29AABCT5678R1Z4',
      businessType: 'Pvt Ltd Startup',
      assessmentYear: 'AY_2025_26',
    },
    financialData: {
      businessIncome: { type: 'REGULAR', netProfit: -2500000 },
      otherSources: { fdInterest: 100000, savingsInterest: 20000, dividends: 50000, other: 0 },
      deductions: [
        { section: '80-IAC', description: 'Startup Tax Holiday', amount: 0 },
      ],
      gst: {
        outwardSupplies: [
          { description: 'SaaS Platform (B2B)', hsn: '9983', quantity: 1, unitPrice: 120000000, gstRate: 18, isInterState: false, supplyType: 'B2B' },
        ],
        inwardSupplies: [],
        itcOpening: { cgst: 100000, sgst: 100000, igst: 0 },
        tdsDeducted: 0,
      },
      tds: 0,
      advanceTaxPaid: 0,
      filingDate: '2025-10-28',
      dueDate: '2025-10-31',
    },
    correctAnswers: {
      incomeHeads: ['BUSINESS', 'OTHER_SOURCES'],
      deductionClassification: {},
      recommendedRegime: 'NEW',
      taxLiability: { old: 0, new: 0 },
      taxableIncome: { old: 0, new: 0 },
      totalDeductions: 0,
      compliance: { interest234A: 0, interest234B: 0, interest234C: 0, penalty234F: 0 },
      gst: {
        totalOutputTax: 2160000,
        totalInputTax: 1800000,
        netTaxLiability: 360000,
        itcCarriedForward: 0,
      },
    },
    assessmentRubric: {
      steps: [
        { name: 'Startup 80-IAC Eligibility', maxMarks: 15, description: 'DPIIT-recognized, incorporated after Apr 2016, turnover < ₹100Cr. 100% deduction for 3 consecutive assessment years out of first 10' },
        { name: '80-IAC — Loss Year Impact', maxMarks: 15, description: 'No profit → no 80-IAC deduction this year. But can carry forward losses. 80-IAC clock continues to tick' },
        { name: 'Loss Carry-Forward — Section 72', maxMarks: 15, description: 'Business loss carry-forward: 8 years for companies (extended to 10 for startups). Set off against business income only' },
        { name: 'ESOP Taxation — Section 17(2)', maxMarks: 15, description: 'ESOP perquisite taxed at vesting as salary income in employee hands. Employer no TDS obligation if not on payroll. Employee must declare and pay advance tax' },
        { name: 'R&D Expense — Section 35(2AB)', maxMarks: 10, description: 'Weighted deduction of 100% (no longer 200% from AY 2021-22). R&D ₹3L is fully deductible' },
        { name: 'Company Tax — Loss Year', maxMarks: 10, description: 'No tax liability (loss). But must file return to carry forward losses. MAT not applicable (no book profit tax if loss)' },
        { name: 'GST — SaaS Classification', maxMarks: 10, description: 'SaaS @ 18% (SAC 9983). ITC on cloud infrastructure, software licenses' },
        { name: 'Compliance', maxMarks: 10, description: 'Filed before due date. No §234A/B/C interest. Startup compliance: DPIIT certificate, audit under 44AB' },
      ],
    },
    notices: [
      {
        type: 'INTIMATION_143_1',
        description: 'Intimation under Section 143(1) — Loss carry-forward claim of ₹4,00,00,000 exceeds the loss reported in prior year returns as per CPC records (₹3,50,00,000).',
        data: { mismatchFields: ['Brought Forward Loss'], claimedLoss: 4000000, availableLoss: 3500000, difference: 500000 },
        correctResponse: 'Review prior year returns. The difference of ₹5,00,000 is due to a rectification filed for AY 2022-23 which increased the loss but CPC records have not been updated. File a rectification under Section 154 with supporting documents showing the corrected loss of ₹4,00,00,000. The additional loss of ₹5,00,000 is accepted pending CPC update.',
        dueDate: '2025-12-20',
      },
    ],
    estimatedTime: 55,
  },
];

export const TIER_INFO = [
  { tier: 1, label: 'Beginner', description: 'ITR-1 with salary and standard deductions', color: 'from-green-600 to-emerald-600', icon: '🌱' },
  { tier: 2, label: 'Easy', description: 'ITR-2 with capital gains and multiple properties', color: 'from-blue-600 to-cyan-600', icon: '📘' },
  { tier: 3, label: 'Medium', description: 'ITR-4 with presumptive taxation and advance tax', color: 'from-amber-600 to-orange-600', icon: '⚡' },
  { tier: 4, label: 'Hard', description: 'ITR-3/5 with GST filing, ITC, and notices', color: 'from-purple-600 to-pink-600', icon: '🔥' },
  { tier: 5, label: 'Expert', description: 'ITR-6 with GST audit, loss setoff, and scrutiny', color: 'from-red-600 to-rose-600', icon: '👑' },
];
