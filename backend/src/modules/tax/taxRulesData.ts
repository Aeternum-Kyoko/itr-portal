/**
 * Official Indian Tax Rules Guide
 * Comprehensive reference data for Indian Income Tax and GST rules
 * sourced from Income Tax Act, 1961, GST Act 2017, and CBDT/CBIC notifications.
 *
 * This serves as the knowledge base for the in-app rules guide section.
 */

export interface RuleSection {
  id: string;
  act: 'INCOME_TAX' | 'GST' | 'FINANCE_ACT';
  section: string;
  title: string;
  category: string;
  description: string;
  eligibility?: string;
  limits?: { label: string; value: string }[];
  rates?: { label: string; value: string }[];
  conditions?: string[];
  examples?: string[];
  officialRef: string;
  effectiveFrom?: string;
}

export const TAX_RULES: RuleSection[] = [
  // ─── Income Tax Slabs ───
  {
    id: 'slabs-new-2026',
    act: 'INCOME_TAX',
    section: 'Section 115BAC',
    title: 'New Tax Regime Slabs (AY 2026-27)',
    category: 'Tax Slabs',
    description: 'The New Tax Regime under Section 115BAC provides concessional tax rates with limited deductions. Default regime from AY 2024-25 onwards.',
    rates: [
      { label: 'Up to ₹3,00,000', value: 'Nil' },
      { label: '₹3,00,001 – ₹7,00,000', value: '5%' },
      { label: '₹7,00,001 – ₹10,00,000', value: '10%' },
      { label: '₹10,00,001 – ₹12,00,000', value: '15%' },
      { label: '₹12,00,001 – ₹15,00,000', value: '20%' },
      { label: 'Above ₹15,00,000', value: '30%' },
    ],
    limits: [
      { label: 'Standard Deduction', value: '₹75,000' },
      { label: 'Rebate u/s 87A (income ≤ ₹12L)', value: 'Up to ₹60,000' },
    ],
    officialRef: 'Finance Act 2025, Section 115BAC',
    effectiveFrom: '2025-04-01',
  },
  {
    id: 'slabs-old-2026',
    act: 'INCOME_TAX',
    section: 'Old Regime',
    title: 'Old Tax Regime Slabs (AY 2026-27)',
    category: 'Tax Slabs',
    description: 'The Old Tax Regime allows all exemptions and deductions (80C, 80D, HRA, LTA, etc.) but with higher tax rates.',
    rates: [
      { label: 'Up to ₹2,50,000 (below 60)', value: 'Nil' },
      { label: '₹2,50,001 – ₹5,00,000', value: '5%' },
      { label: '₹5,00,001 – ₹10,00,000', value: '20%' },
      { label: 'Above ₹10,00,000', value: '30%' },
      { label: 'Senior (60-80): up to ₹3L', value: 'Nil' },
      { label: 'Super Senior (80+): up to ₹5L', value: 'Nil' },
    ],
    limits: [
      { label: 'Standard Deduction', value: '₹50,000' },
      { label: 'Rebate u/s 87A (income ≤ ₹5L)', value: 'Up to ₹12,500' },
    ],
    officialRef: 'Income Tax Act, 1961, First Schedule',
    effectiveFrom: '1961-04-01',
  },

  // ─── Deductions ───
  {
    id: 'sec-80c',
    act: 'INCOME_TAX',
    section: 'Section 80C',
    title: 'Investments & Expenses (80C)',
    category: 'Deductions',
    description: 'Deduction for investments in specified instruments and certain expenses. Available only under Old Regime.',
    eligibility: 'Individuals and HUFs only',
    limits: [{ label: 'Maximum deduction', value: '₹1,50,000 per FY' }],
    conditions: [
      'PPF, EPF, ELSS, NSC, Tax-saving FD (5yr), Senior Citizen Savings Scheme',
      'Life insurance premium (premium ≤ 10% of sum assured for policies issued after Apr 2012)',
      'Home loan principal repayment (Section 80C includes principal portion of EMI)',
      'Sukanya Samriddhi Yojana, ULIP, Pension Fund (Section 80CCC)',
      'Tuition fees for up to 2 children',
      'Senior citizen savings scheme, 5-year post office deposit',
    ],
    officialRef: 'Section 80C, Income Tax Act, 1961',
  },
  {
    id: 'sec-80d',
    act: 'INCOME_TAX',
    section: 'Section 80D',
    title: 'Health Insurance Premium (80D)',
    category: 'Deductions',
    description: 'Deduction for health insurance premium and preventive health checkup expenses.',
    limits: [
      { label: 'Self/family (below 60)', value: '₹25,000' },
      { label: 'Self/family (senior citizen)', value: '₹50,000' },
      { label: 'Parents (below 60)', value: '₹25,000' },
      { label: 'Parents (senior citizen)', value: '₹50,000' },
      { label: 'Preventive health checkup (within above)', value: '₹5,000' },
      { label: 'Medical expenses (no insurance, senior)', value: '₹50,000' },
    ],
    officialRef: 'Section 80D, Income Tax Act, 1961',
  },
  {
    id: 'sec-80ccd1b',
    act: 'INCOME_TAX',
    section: 'Section 80CCD(1B)',
    title: 'Additional NPS Contribution',
    category: 'Deductions',
    description: 'Additional deduction for contributions to National Pension System (NPS) over and above the ₹1.5L 80C limit.',
    limits: [{ label: 'Maximum additional deduction', value: '₹50,000' }],
    officialRef: 'Section 80CCD(1B), Income Tax Act, 1961',
  },
  {
    id: 'sec-80e',
    act: 'INCOME_TAX',
    section: 'Section 80E',
    title: 'Education Loan Interest (80E)',
    category: 'Deductions',
    description: 'Deduction for interest paid on education loan for higher studies (self, spouse, children).',
    limits: [{ label: 'Interest portion', value: 'No upper limit' }],
    conditions: [
      'Loan must be from a financial institution or approved charitable institution',
      'Deduction available for 8 assessment years starting from the year interest payment begins',
      'Covers higher education (after 12th standard) in India or abroad',
    ],
    officialRef: 'Section 80E, Income Tax Act, 1961',
  },
  {
    id: 'sec-80ee',
    act: 'INCOME_TAX',
    section: 'Section 80EE',
    title: 'First-Time Home Buyer (80EE)',
    category: 'Deductions',
    description: 'Additional deduction for first-time home buyers on home loan interest.',
    limits: [
      { label: 'Additional deduction', value: '₹50,000' },
      { label: 'Loan amount', value: '≤ ₹35 lakh' },
      { label: 'Property value', value: '≤ ₹50 lakh' },
    ],
    conditions: [
      'Loan sanctioned between 1-Apr-2016 and 31-Mar-2017',
      'First-time home buyer (no prior ownership)',
      'Available over and above Section 24(b) ₹2L limit',
    ],
    officialRef: 'Section 80EE, Income Tax Act, 1961',
  },
  {
    id: 'sec-80eea',
    act: 'INCOME_TAX',
    section: 'Section 80EEA',
    title: 'First-Time Home Buyer (80EEA)',
    category: 'Deductions',
    description: 'Additional deduction for first-time home buyers on home loan interest (extended version of 80EE).',
    limits: [
      { label: 'Additional deduction', value: '₹1,50,000' },
      { label: 'Stamp duty value', value: '≤ ₹45 lakh' },
    ],
    conditions: [
      'Loan sanctioned between 1-Apr-2019 and 31-Mar-2022',
      'First-time home buyer',
      'Available over and above Section 24(b) ₹2L limit',
    ],
    officialRef: 'Section 80EEA, Income Tax Act, 1961',
  },
  {
    id: 'sec-80dd',
    act: 'INCOME_TAX',
    section: 'Section 80DD',
    title: 'Disability of Dependent (80DD)',
    category: 'Deductions',
    description: 'Deduction for expenses on maintenance/treatment of dependent with disability.',
    limits: [
      { label: 'Disability 40% to 80%', value: '₹75,000' },
      { label: 'Disability 80% or more', value: '₹1,25,000' },
    ],
    officialRef: 'Section 80DD, Income Tax Act, 1961',
  },
  {
    id: 'sec-80u',
    act: 'INCOME_TAX',
    section: 'Section 80U',
    title: 'Self Disability (80U)',
    category: 'Deductions',
    description: 'Deduction for individual suffering from disability (self).',
    limits: [
      { label: 'Disability 40% to 80%', value: '₹75,000' },
      { label: 'Disability 80% or more', value: '₹1,25,000' },
    ],
    officialRef: 'Section 80U, Income Tax Act, 1961',
  },
  {
    id: 'sec-80ddb',
    act: 'INCOME_TAX',
    section: 'Section 80DDB',
    title: 'Medical Treatment (80DDB)',
    category: 'Deductions',
    description: 'Deduction for medical treatment of specified diseases for self or dependent.',
    limits: [
      { label: 'Below 60 years', value: '₹40,000' },
      { label: 'Senior citizen (60+)', value: '₹1,00,000' },
    ],
    conditions: [
      'Specified diseases: neurological, cancer, AIDS, chronic renal failure, haemophilia',
      'Prescription from specialist doctor required',
    ],
    officialRef: 'Section 80DDB, Income Tax Act, 1961',
  },
  {
    id: 'sec-80gg',
    act: 'INCOME_TAX',
    section: 'Section 80GG',
    title: 'Rent Paid (No HRA) (80GG)',
    category: 'Deductions',
    description: 'Deduction for rent paid when HRA is not received from employer.',
    limits: [{ label: 'Maximum', value: 'Least of: ₹60,000 / 25% of salary / 10% of (total income - rent)' }],
    conditions: [
      'Employee does not receive HRA',
      'Self or spouse or minor child should not own any house in the place of work',
      'Should not own any self-occupied house at any other place',
    ],
    officialRef: 'Section 80GG, Income Tax Act, 1961',
  },
  {
    id: 'sec-24b',
    act: 'INCOME_TAX',
    section: 'Section 24(b)',
    title: 'Home Loan Interest Deduction',
    category: 'Deductions',
    description: 'Deduction for interest on home loan under Income from House Property.',
    limits: [
      { label: 'Self-occupied property', value: '₹2,00,000' },
      { label: 'Let-out property', value: 'No limit (full interest deductible)' },
      { label: 'Pre-construction interest', value: '₹2,00,000 (in 5 equal installments)' },
    ],
    officialRef: 'Section 24(b), Income Tax Act, 1961',
  },

  // ─── Capital Gains Exemptions ───
  {
    id: 'sec-54',
    act: 'INCOME_TAX',
    section: 'Section 54',
    title: 'Capital Gains on Residential Property',
    category: 'Capital Gains',
    description: 'Exemption from LTCG on sale of residential house if reinvested in another residential house.',
    conditions: [
      'Asset transferred must be a residential house (long-term)',
      'New house purchased within 1 year before or 2 years after sale',
      'Or new house constructed within 3 years',
      'Exemption = (Capital Gains × Amount Reinvested / Sale Consideration)',
      'Only 1 residential house can be purchased (amended in Finance Act 2023 for AY 2024-25)',
      'New property must be held for 3 years (lock-in)',
    ],
    officialRef: 'Section 54, Income Tax Act, 1961',
  },
  {
    id: 'sec-54ec',
    act: 'INCOME_TAX',
    section: 'Section 54EC',
    title: 'Capital Gains Bonds',
    category: 'Capital Gains',
    description: 'Exemption from LTCG by investing in specified bonds within 6 months of sale.',
    limits: [{ label: 'Maximum investment', value: '₹50,00,000 per FY' }],
    conditions: [
      'Bonds issued by NHAI, REC, PFC, IRFC (notified)',
      'Investment must be made within 6 months of transfer',
      'Lock-in period: 5 years',
      'Rate of interest: ~5-5.25% (taxable)',
    ],
    officialRef: 'Section 54EC, Income Tax Act, 1961',
  },
  {
    id: 'sec-54f',
    act: 'INCOME_TAX',
    section: 'Section 54F',
    title: 'Capital Gains on Any Asset (Residential Reinvestment)',
    category: 'Capital Gains',
    description: 'Exemption from LTCG on sale of any long-term capital asset (except residential house) if reinvested in residential house.',
    conditions: [
      'Sale proceeds (not just gains) must be reinvested for full exemption',
      'Partial reinvestment: Exemption = (Gains × Sale Consideration Reinvested / Total Sale Consideration)',
      'Taxpayer should not own more than 1 residential house on date of transfer',
      'New house purchased 1 year before or 2 years after, or constructed within 3 years',
    ],
    officialRef: 'Section 54F, Income Tax Act, 1961',
  },

  // ─── Presumptive Taxation ───
  {
    id: 'sec-44ad',
    act: 'INCOME_TAX',
    section: 'Section 44AD',
    title: 'Presumptive Taxation for Small Business',
    category: 'Presumptive',
    description: 'Simplified taxation scheme for small businesses based on a percentage of turnover.',
    rates: [
      { label: 'Digital receipts', value: '6% of turnover' },
      { label: 'Cash receipts', value: '8% of turnover' },
    ],
    limits: [
      { label: 'Turnover limit (AY 2024-25)', value: '₹2 crore' },
      { label: 'Turnover limit (AY 2025-26+)', value: '₹3 crore (if cash ≤ 5%)' },
    ],
    conditions: [
      'Available to resident individuals, HUFs, partnerships (not LLPs)',
      'No separate deduction for business expenses or depreciation',
      'Advance tax not required if 44AD opted',
      'If opted out, cannot re-opt for 5 years',
    ],
    officialRef: 'Section 44AD, Income Tax Act, 1961',
  },
  {
    id: 'sec-44ada',
    act: 'INCOME_TAX',
    section: 'Section 44ADA',
    title: 'Presumptive Taxation for Professionals',
    category: 'Presumptive',
    description: 'Simplified taxation for professionals based on 50% of gross receipts.',
    rates: [{ label: 'Presumptive income', value: '50% of gross receipts' }],
    limits: [
      { label: 'Receipts limit (AY 2024-25)', value: '₹50 lakh' },
      { label: 'Receipts limit (AY 2025-26+)', value: '₹75 lakh (if digital ≥ 95%)' },
    ],
    conditions: [
      'Applicable to: legal, medical, engineering, architectural, accounting, technical consultancy, interior decoration',
      'No separate deduction for profession expenses',
      'Advance tax provisions apply',
    ],
    officialRef: 'Section 44ADA, Income Tax Act, 1961',
  },
  {
    id: 'sec-44ae',
    act: 'INCOME_TAX',
    section: 'Section 44AE',
    title: 'Presumptive Taxation for Transport Vehicles',
    category: 'Presumptive',
    description: 'Simplified taxation for goods transport vehicle owners.',
    rates: [{ label: 'Per heavy vehicle per month', value: '₹1,000' }],
    conditions: [
      'Applicable to heavy goods vehicles (gross vehicle weight ≥ 12 tonnes)',
      'Income = ₹1,000 × number of vehicles × months owned',
      'No separate deduction for vehicle expenses or depreciation',
    ],
    officialRef: 'Section 44AE, Income Tax Act, 1961',
  },

  // ─── Interest & Penalties ───
  {
    id: 'sec-234a',
    act: 'INCOME_TAX',
    section: 'Section 234A',
    title: 'Interest for Late Filing',
    category: 'Interest & Penalties',
    description: 'Interest at 1% per month (or part thereof) on unpaid tax for delay in filing return.',
    rates: [{ label: 'Interest rate', value: '1% per month or part thereof' }],
    conditions: [
      'Calculated on unpaid tax after deducting TDS/TCS/advance tax',
      'Counted from the day after the due date until the date of filing',
    ],
    officialRef: 'Section 234A, Income Tax Act, 1961',
  },
  {
    id: 'sec-234b',
    act: 'INCOME_TAX',
    section: 'Section 234B',
    title: 'Interest for Default in Advance Tax',
    category: 'Interest & Penalties',
    description: 'Interest at 1% per month on shortfall in advance tax payment (if < 90% of assessed tax).',
    rates: [{ label: 'Interest rate', value: '1% per month or part thereof' }],
    conditions: [
      'Applies if advance tax paid < 90% of assessed tax',
      'Interest on shortfall from 1st April of AY to date of filing',
    ],
    officialRef: 'Section 234B, Income Tax Act, 1961',
  },
  {
    id: 'sec-234c',
    act: 'INCOME_TAX',
    section: 'Section 234C',
    title: 'Interest for Advance Tax Deferment',
    category: 'Interest & Penalties',
    description: 'Interest at 1% per month on shortfall in each advance tax installment.',
    rates: [{ label: 'Interest rate', value: '1% per month for 3 months (1 month for last installment)' }],
    conditions: [
      'Installment 1 (15% by 15-Jun): 1% for 3 months on shortfall',
      'Installment 2 (30% by 15-Sep): 1% for 3 months on shortfall',
      'Installment 3 (60% by 15-Dec): 1% for 3 months on shortfall',
      'Installment 4 (100% by 15-Mar): 1% for 1 month on shortfall',
    ],
    officialRef: 'Section 234C, Income Tax Act, 1961',
  },
  {
    id: 'sec-234f',
    act: 'INCOME_TAX',
    section: 'Section 234F',
    title: 'Late Filing Fee',
    category: 'Interest & Penalties',
    description: 'Fee for filing return after the due date under Section 139(1).',
    limits: [
      { label: 'Filed before 31-Dec', value: '₹5,000' },
      { label: 'Filed after 31-Dec', value: '₹10,000' },
      { label: 'Income ≤ ₹5L', value: '₹1,000' },
    ],
    officialRef: 'Section 234F, Income Tax Act, 1961',
  },

  // ─── Advance Tax ───
  {
    id: 'advance-tax',
    act: 'INCOME_TAX',
    section: 'Section 208-219',
    title: 'Advance Tax Installments',
    category: 'Compliance',
    description: 'Advance tax is payable if estimated tax liability after TDS ≥ ₹10,000. Payable in 4 installments.',
    rates: [
      { label: 'By 15th June', value: '15% of net tax' },
      { label: 'By 15th September', value: '30% of net tax (cumulative)' },
      { label: 'By 15th December', value: '60% of net tax (cumulative)' },
      { label: 'By 15th March', value: '100% of net tax (cumulative)' },
    ],
    conditions: [
      'Not applicable if tax liability after TDS < ₹10,000',
      'Senior citizens (60+) with no business/profession income are exempt',
      'Presumptive taxpayers under 44AD/44ADA can pay 100% by 15th March',
    ],
    officialRef: 'Sections 208-219, Income Tax Act, 1961',
  },

  // ─── GST Rules ───
  {
    id: 'gst-registration',
    act: 'GST',
    section: 'Section 22 & 24',
    title: 'GST Registration Threshold',
    category: 'GST Registration',
    description: 'Mandatory GST registration based on aggregate turnover.',
    limits: [
      { label: 'Goods (normal category states)', value: '₹40 lakh' },
      { label: 'Services (normal category states)', value: '₹20 lakh' },
      { label: 'Special category states (goods)', value: '₹20 lakh' },
      { label: 'Special category states (services)', value: '₹10 lakh' },
      { label: 'Composition scheme limit', value: '₹1.5 crore (₹75L services)' },
    ],
    officialRef: 'Section 22 & 24, CGST Act 2017',
  },
  {
    id: 'gst-rates',
    act: 'GST',
    section: 'Schedule I-V',
    title: 'GST Rate Slabs',
    category: 'GST Rates',
    description: 'India has a multi-tier GST rate structure with 4 main rates plus special rates.',
    rates: [
      { label: 'Nil rate', value: '0% (essential items: cereals, books, etc.)' },
      { label: 'Lower rate', value: '5% (common use items)' },
      { label: 'Standard rate 1', value: '12% (processed food, computers)' },
      { label: 'Standard rate 2', value: '18% (most goods & services)' },
      { label: 'Higher rate', value: '28% (luxury items, automobiles, tobacco)' },
      { label: 'Special rate (gold)', value: '3%' },
      { label: 'Special rate (precious stones)', value: '0.25%' },
    ],
    officialRef: 'Schedule I-V, CGST Act 2017',
  },
  {
    id: 'gst-itc-17-5',
    act: 'GST',
    section: 'Section 17(5)',
    title: 'Blocked ITC (Ineligible Input Tax Credit)',
    category: 'GST ITC',
    description: 'Input tax credit not available on certain inputs/input services as per Section 17(5).',
    conditions: [
      'Motor vehicles for transport of persons (capacity ≤ 13 including driver) — except when used for further supply or transportation',
      'Food, beverages, outdoor catering (except when used for further supply)',
      'Club membership, health, fitness centre',
      'Travel benefits to employees on leave (including LTC)',
      'Works contract services for construction of immovable property (except plant & machinery)',
      'Goods/services for personal use',
      'Goods lost, stolen, destroyed, or written off',
      'Goods/services received by a non-registered person',
    ],
    officialRef: 'Section 17(5), CGST Act 2017',
  },
  {
    id: 'gst-returns',
    act: 'GST',
    section: 'Section 37-42',
    title: 'GST Return Filing Schedule',
    category: 'GST Compliance',
    description: 'Various GST returns and their due dates for regular registered persons.',
    rates: [
      { label: 'GSTR-1 (monthly)', value: '11th of next month' },
      { label: 'GSTR-3B (monthly)', value: '20th of next month' },
      { label: 'GSTR-4 (composition, FY)', value: '30th April of next FY' },
      { label: 'GSTR-9 (annual return)', value: '31st December of next FY' },
      { label: 'GSTR-9C (reconciliation)', value: '31st December of next FY (turnover > ₹5Cr)' },
    ],
    officialRef: 'Sections 37-42, CGST Act 2017',
  },
  {
    id: 'gst-pos',
    act: 'GST',
    section: 'IGST Section 12-13',
    title: 'Place of Supply Rules',
    category: 'GST',
    description: 'Determines whether a supply is intra-state (CGST+SGST) or inter-state (IGST).',
    conditions: [
      'Goods: Location of supplier → Location of recipient (if registered) or delivery address',
      'Services: Location of recipient (if available) or location of supplier',
      'Immovable property: Where the property is located',
      'Transportation: Place of embarkation',
      'OIDAR services: Location of recipient',
    ],
    officialRef: 'Section 12-13, IGST Act 2017',
  },
  {
    id: 'gst-rcm',
    act: 'GST',
    section: 'Section 9(3) & 9(4)',
    title: 'Reverse Charge Mechanism (RCM)',
    category: 'GST',
    description: 'Recipient pays tax instead of supplier under reverse charge.',
    conditions: [
      'Specified services: GTA, legal, sponsorship, director\'s fees, insurance agent',
      'Supply from unregistered dealer to registered dealer (₹5,000/day threshold)',
      'Import of services',
      'RCM tax must be paid in cash (cannot use ITC for RCM payment)',
      'ITC available on RCM payment if used for business',
    ],
    officialRef: 'Section 9(3) & 9(4), CGST Act 2017',
  },

  // ─── ITR Forms ───
  {
    id: 'itr-forms',
    act: 'INCOME_TAX',
    section: 'ITR Forms',
    title: 'ITR Form Selection Guide',
    category: 'ITR Forms',
    description: 'Selection of correct ITR form based on income sources and taxpayer type.',
    rates: [
      { label: 'ITR-1 (Sahaj)', value: 'Salary + 1 HP + Other Sources (≤ ₹50L)' },
      { label: 'ITR-2', value: 'Capital gains, multiple HP, no business' },
      { label: 'ITR-3', value: 'Business/profession income (regular)' },
      { label: 'ITR-4 (Sugam)', value: 'Presumptive business (44AD/44ADA/44AE)' },
      { label: 'ITR-5', value: 'Firms, LLPs, AOPs, BOIs' },
      { label: 'ITR-6', value: 'Companies (non-Section 11)' },
      { label: 'ITR-7', value: 'Trusts, political parties, institutions' },
    ],
    officialRef: 'CBDT Notification on ITR Forms',
  },

  // ─── Loss Setoff Rules ───
  {
    id: 'loss-setoff',
    act: 'INCOME_TAX',
    section: 'Sections 70-74, 79',
    title: 'Loss Setoff & Carry Forward Rules',
    category: 'Losses',
    description: 'Rules for setting off losses against income and carrying forward unabsorbed losses.',
    rates: [
      { label: 'House Property Loss', value: '8 years carry forward' },
      { label: 'Non-speculative Business Loss', value: '8 years' },
      { label: 'Speculative Business Loss', value: '4 years' },
      { label: 'STCG Loss', value: '8 years (STCG only)' },
      { label: 'LTCG Loss', value: '8 years (LTCG only)' },
      { label: 'Other Sources Loss', value: 'No carry forward' },
    ],
    conditions: [
      'Intra-head setoff first, then inter-head',
      'Speculative loss: only against speculative income',
      'Capital loss: only against capital gains (STCG→STCG, LTCG→LTCG)',
      'House property loss: against any head except salary',
      'Business loss: against any head except salary & speculative',
      'Return must be filed within due date to claim carry forward (§80)',
    ],
    officialRef: 'Sections 70-74, 79, 80 of Income Tax Act, 1961',
  },
];

/**
 * Get rules filtered by category
 */
export function getRulesByCategory(category: string): RuleSection[] {
  return TAX_RULES.filter(r => r.category === category);
}

/**
 * Get all unique categories
 */
export function getRuleCategories(): string[] {
  return [...new Set(TAX_RULES.map(r => r.category))];
}

/**
 * Get rules by act
 */
export function getRulesByAct(act: 'INCOME_TAX' | 'GST' | 'FINANCE_ACT'): RuleSection[] {
  return TAX_RULES.filter(r => r.act === act);
}

/**
 * Search rules by keyword
 */
export function searchRules(query: string): RuleSection[] {
  const q = query.toLowerCase();
  return TAX_RULES.filter(r =>
    r.title.toLowerCase().includes(q) ||
    r.section.toLowerCase().includes(q) ||
    r.description.toLowerCase().includes(q) ||
    r.category.toLowerCase().includes(q),
  );
}
