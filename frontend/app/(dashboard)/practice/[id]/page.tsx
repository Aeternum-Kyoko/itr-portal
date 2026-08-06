'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { casesApi, attemptsApi, taxApi, mlApi } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { ChevronRight, ChevronLeft, Check, Loader2, AlertCircle, Lightbulb } from 'lucide-react';

const STEPS = ['Income Sources', 'Salary Details', 'Deductions', 'Tax Calculation', 'Review & Submit'];
const DEDUCTION_SECTIONS = ['80C', '80D', '80CCD(1B)', '24b', '80TTA', '80E', '80G', '80EEA', 'Other'];

interface CaseData {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  assessmentYear: string;
  incomeData: {
    salary?: Record<string, number | boolean>;
    deductions?: Array<{ section: string; description: string; amount: number }>;
    capitalGains?: unknown[];
    houseProperty?: Record<string, unknown>;
    otherSources?: Record<string, number>;
  };
  points: number;
}

export default function PracticeCasePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [caseData, setCaseData] = useState<CaseData | null>(null);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [startTime] = useState(Date.now());

  // Form state
  const [selectedSources, setSelectedSources] = useState<string[]>(['SALARY']);
  const [salaryForm, setSalaryForm] = useState({
    annualCTC: 0, basicSalary: 0, hra: 0, specialAllowance: 0, bonus: 0,
    lta: 0, employerNPS: 0, epfContribution: 0, professionalTax: 0, tdsDeducted: 0,
    rentPaid: 0, isMetroCity: true,
  });
  const [deductionClassification, setDeductionClassification] = useState<Record<string, string>>({});
  const [deductionAmounts, setDeductionAmounts] = useState<Record<string, number>>({});
  const [selectedRegime, setSelectedRegime] = useState<'OLD' | 'NEW'>('OLD');
  const [taxResult, setTaxResult] = useState<Record<string, unknown> | null>(null);
  const [hint, setHint] = useState<string | null>(null);
  const [hintLoading, setHintLoading] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const [caseRes, attemptRes] = await Promise.all([
          casesApi.getById(id),
          attemptsApi.start(id),
        ]);
        setCaseData(caseRes.data.data);
        setAttemptId(attemptRes.data.data.id);

        // Pre-fill salary form from case data
        const income = caseRes.data.data.incomeData;
        if (income?.salary) {
          setSalaryForm(prev => ({ ...prev, ...income.salary as typeof prev }));
        }

        // Pre-fill deduction sections
        if (income?.deductions) {
          const amounts: Record<string, number> = {};
          income.deductions.forEach((d: { section: string; description: string; amount: number }) => {
            amounts[d.description] = d.amount;
          });
          setDeductionAmounts(amounts);
        }
      } catch (err) {
        console.error('Failed to load case', err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [id]);

  const calculateTax = useCallback(async () => {
    try {
      const res = await taxApi.compare({
        assessmentYear: caseData?.assessmentYear || 'AY_2025_26',
        age: 30,
        salary: salaryForm,
        deductions: {
          section80C: deductionAmounts['Section 80C'] || 0,
          section80D: deductionAmounts['Section 80D'] || 0,
          section80CCD1B: deductionAmounts['NPS Additional'] || 0,
        },
      });
      setTaxResult(res.data.data);
    } catch (err) {
      console.error('Tax calculation failed', err);
    }
  }, [caseData, salaryForm, deductionAmounts]);

  const fetchHint = async () => {
    setHintLoading(true);
    setHint(null);
    try {
      const stepNames = ['income_sources', 'salary_details', 'deductions', 'tax_calculation', 'review_submit'];
      const res = await mlApi.generateHint({
        wizardStep: stepNames[currentStep],
        caseId: id,
        currentData: { selectedSources, salaryForm, deductionClassification, selectedRegime },
      });
      setHint(res.data.data?.hint || res.data.data?.explanation || 'No hint available for this step.');
    } catch {
      setHint('Hint service unavailable. Try reviewing the case description carefully.');
    } finally {
      setHintLoading(false);
    }
  };

  useEffect(() => { setHint(null); }, [currentStep]);

  useEffect(() => {
    if (currentStep === 3) calculateTax();
  }, [currentStep, calculateTax]);

  const handleSubmit = async () => {
    if (!attemptId) return;
    setSubmitting(true);
    try {
      const timeTaken = Math.floor((Date.now() - startTime) / 1000);
      const result = taxResult as Record<string, Record<string, number>> | null;
      const userAnswers = {
        selectedIncomeSources: selectedSources,
        incomeData: { salary: salaryForm },
        deductionClassification,
        selectedRegime,
        calculatedTax: result?.[selectedRegime.toLowerCase()]?.totalTaxLiability || 0,
        totalDeductions: Object.values(deductionAmounts).reduce((a, b) => a + b, 0),
      };
      await attemptsApi.submit(attemptId, userAnswers as Record<string, unknown>, timeTaken);
      router.push(`/practice/${id}/result?attemptId=${attemptId}`);
    } catch (err) {
      console.error('Submit failed', err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="p-8 flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!caseData) return (
    <div className="p-8 text-center text-muted-foreground">
      <AlertCircle className="w-12 h-12 mx-auto mb-4" />
      <p>Case not found</p>
    </div>
  );

  const income = caseData.incomeData;

  return (
    <div className="p-8 max-w-4xl mx-auto animate-fade-in">
      {/* Case Header */}
      <div className="glass rounded-2xl p-6 border border-white/10 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold mb-1">{caseData.title}</h1>
            <p className="text-sm text-muted-foreground">{caseData.description}</p>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">{caseData.difficulty}</span>
        </div>
      </div>

      {/* Step Progress */}
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((step, i) => (
          <div key={i} className="flex items-center flex-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${i < currentStep ? 'bg-green-600 text-white' : i === currentStep ? 'bg-indigo-600 text-white' : 'bg-white/10 text-muted-foreground'}`}>
              {i < currentStep ? <Check className="w-4 h-4" /> : i + 1}
            </div>
            {i < STEPS.length - 1 && (
              <div className={`h-0.5 flex-1 mx-2 step-connector ${i < currentStep ? 'bg-green-600' : 'bg-white/10'}`} />
            )}
          </div>
        ))}
      </div>
      <p className="text-center text-sm font-medium mb-6 text-indigo-300">{STEPS[currentStep]}</p>

      {/* Hint Section */}
      <div className="mb-4">
        {hint ? (
          <div className="glass rounded-xl p-4 border border-amber-500/30 bg-amber-500/5">
            <div className="flex items-start gap-3">
              <Lightbulb className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-amber-200 leading-relaxed">{hint}</p>
                <button onClick={() => setHint(null)} className="text-xs text-muted-foreground hover:text-foreground mt-2">Dismiss</button>
              </div>
            </div>
          </div>
        ) : (
          <button onClick={fetchHint} disabled={hintLoading}
            className="flex items-center gap-2 text-xs text-amber-400 hover:text-amber-300 disabled:opacity-50 transition-colors">
            {hintLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Lightbulb className="w-3.5 h-3.5" />}
            {hintLoading ? 'Getting hint...' : 'Get a hint for this step'}
          </button>
        )}
      </div>

      {/* Step Content */}
      <div className="glass rounded-2xl p-6 border border-white/10 mb-6 min-h-[400px]">

        {/* Step 0: Income Sources */}
        {currentStep === 0 && (
          <div>
            <h2 className="text-lg font-semibold mb-2">Select Income Sources</h2>
            <p className="text-sm text-muted-foreground mb-6">Based on the case scenario, select all applicable income sources.</p>
            <div className="grid grid-cols-2 gap-4">
              {[
                { key: 'SALARY', label: 'Salary Income', desc: 'Employment income, allowances' },
                { key: 'HOUSE_PROPERTY', label: 'House Property', desc: 'Rental income or notional rent' },
                { key: 'CAPITAL_GAINS', label: 'Capital Gains', desc: 'Profit from selling assets' },
                { key: 'BUSINESS', label: 'Business/Profession', desc: 'Self-employment income' },
                { key: 'OTHER_SOURCES', label: 'Other Sources', desc: 'Interest, dividends, etc.' },
              ].map((source) => (
                <button key={source.key}
                  onClick={() => setSelectedSources(prev =>
                    prev.includes(source.key) ? prev.filter(s => s !== source.key) : [...prev, source.key]
                  )}
                  className={`p-4 rounded-xl border text-left transition-all ${selectedSources.includes(source.key) ? 'bg-indigo-600/20 border-indigo-500/50 text-indigo-100' : 'bg-white/5 border-white/10 hover:border-white/20'}`}>
                  <div className="font-medium text-sm mb-1">{source.label}</div>
                  <div className="text-xs text-muted-foreground">{source.desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 1: Salary Details */}
        {currentStep === 1 && (
          <div>
            <h2 className="text-lg font-semibold mb-2">Salary Income Details</h2>
            <p className="text-sm text-muted-foreground mb-6">Review and confirm salary details from the case scenario.</p>
            <div className="grid grid-cols-2 gap-4">
              {[
                { key: 'annualCTC', label: 'Annual CTC (₹)' },
                { key: 'basicSalary', label: 'Basic Salary (₹)' },
                { key: 'hra', label: 'HRA Received (₹)' },
                { key: 'specialAllowance', label: 'Special Allowance (₹)' },
                { key: 'bonus', label: 'Bonus (₹)' },
                { key: 'lta', label: 'LTA (₹)' },
                { key: 'epfContribution', label: 'EPF Contribution (₹)' },
                { key: 'tdsDeducted', label: 'TDS Deducted (₹)' },
                { key: 'rentPaid', label: 'Annual Rent Paid (₹)' },
              ].map(({ key, label }) => (
                <div key={key}>
                  <label className="block text-xs font-medium text-muted-foreground mb-1">{label}</label>
                  <input
                    type="number"
                    value={salaryForm[key as keyof typeof salaryForm] as number}
                    onChange={(e) => setSalaryForm(prev => ({ ...prev, [key]: +e.target.value }))}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-indigo-500 transition-all"
                  />
                </div>
              ))}
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Metro City?</label>
                <div className="flex gap-3 mt-2">
                  <button onClick={() => setSalaryForm(prev => ({ ...prev, isMetroCity: true }))}
                    className={`px-4 py-2 rounded-lg text-sm border transition-all ${salaryForm.isMetroCity ? 'bg-indigo-600/20 border-indigo-500/50 text-indigo-300' : 'border-white/10 text-muted-foreground'}`}>Yes</button>
                  <button onClick={() => setSalaryForm(prev => ({ ...prev, isMetroCity: false }))}
                    className={`px-4 py-2 rounded-lg text-sm border transition-all ${!salaryForm.isMetroCity ? 'bg-indigo-600/20 border-indigo-500/50 text-indigo-300' : 'border-white/10 text-muted-foreground'}`}>No</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Deduction Classification */}
        {currentStep === 2 && (
          <div>
            <h2 className="text-lg font-semibold mb-2">Classify Deductions</h2>
            <p className="text-sm text-muted-foreground mb-6">For each deduction in the case, select the correct Income Tax section.</p>
            {income.deductions && income.deductions.length > 0 ? (
              <div className="space-y-4">
                {income.deductions.map((ded) => (
                  <div key={ded.description} className="glass rounded-xl p-4 border border-white/10">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="font-medium text-sm">{ded.description}</p>
                        <p className="text-xs text-indigo-400 font-semibold">{formatCurrency(ded.amount)}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {DEDUCTION_SECTIONS.map((sec) => (
                        <button key={sec}
                          onClick={() => setDeductionClassification(prev => ({ ...prev, [ded.description]: sec }))}
                          className={`px-3 py-1.5 rounded-lg text-xs border transition-all ${deductionClassification[ded.description] === sec ? 'bg-indigo-600/20 border-indigo-500/50 text-indigo-300 font-medium' : 'border-white/10 text-muted-foreground hover:border-white/20'}`}>
                          {sec}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">No deductions in this case</div>
            )}
          </div>
        )}

        {/* Step 3: Tax Calculation */}
        {currentStep === 3 && (
          <div>
            <h2 className="text-lg font-semibold mb-2">Tax Calculation</h2>
            <p className="text-sm text-muted-foreground mb-4">Select your tax regime and review the calculated tax liability.</p>
            <div className="flex gap-4 mb-6">
              {(['OLD', 'NEW'] as const).map((regime) => (
                <button key={regime} onClick={() => setSelectedRegime(regime)}
                  className={`flex-1 p-4 rounded-xl border transition-all ${selectedRegime === regime ? 'bg-indigo-600/20 border-indigo-500/50' : 'border-white/10 hover:border-white/20'}`}>
                  <div className="font-semibold mb-1">{regime} Regime</div>
                  <div className="text-xs text-muted-foreground">{regime === 'OLD' ? 'Higher rates, more deductions' : 'Lower rates, fewer deductions'}</div>
                  {taxResult && (
                    <div className="mt-2 text-lg font-bold text-indigo-300">
                      {formatCurrency((taxResult as Record<string, Record<string, number>>)[regime.toLowerCase()]?.totalTaxLiability || 0)}
                    </div>
                  )}
                </button>
              ))}
            </div>
            {taxResult && (
              <div className="space-y-2">
                {[
                  { label: 'Gross Salary', key: 'grossSalary' },
                  { label: 'HRA Exemption', key: 'hraExemption' },
                  { label: 'Standard Deduction', key: 'standardDeduction' },
                  { label: 'Net Salary', key: 'netSalaryIncome' },
                  { label: 'Total Deductions', key: 'totalDeductions' },
                  { label: 'Taxable Income', key: 'taxableIncome' },
                  { label: 'Tax + Cess', key: 'totalTaxLiability' },
                ].map(({ label, key }) => {
                  const regime = selectedRegime.toLowerCase();
                  const val = (taxResult as Record<string, Record<string, number>>)[regime]?.[key] || 0;
                  return (
                    <div key={key} className="flex items-center justify-between py-1.5 border-b border-white/5 text-sm">
                      <span className="text-muted-foreground">{label}</span>
                      <span className={`font-medium ${val < 0 ? 'text-green-400' : ''}`}>{formatCurrency(Math.abs(val))}{val < 0 ? ' (deduction)' : ''}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Step 4: Review & Submit */}
        {currentStep === 4 && (
          <div>
            <h2 className="text-lg font-semibold mb-2">Review & Submit</h2>
            <p className="text-sm text-muted-foreground mb-6">Review your answers before submitting for assessment.</p>
            <div className="space-y-4">
              <div className="glass rounded-xl p-4 border border-white/10">
                <h4 className="text-sm font-medium mb-2 text-indigo-300">Selected Income Sources</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedSources.map(s => <span key={s} className="text-xs px-2 py-1 rounded bg-indigo-600/20 text-indigo-300">{s}</span>)}
                </div>
              </div>
              <div className="glass rounded-xl p-4 border border-white/10">
                <h4 className="text-sm font-medium mb-2 text-indigo-300">Deduction Classification</h4>
                {Object.entries(deductionClassification).length > 0 ? (
                  <div className="space-y-1">
                    {Object.entries(deductionClassification).map(([desc, section]) => (
                      <div key={desc} className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{desc}</span>
                        <span className="font-medium text-amber-300">{section}</span>
                      </div>
                    ))}
                  </div>
                ) : <p className="text-xs text-muted-foreground">No deductions classified</p>}
              </div>
              <div className="glass rounded-xl p-4 border border-white/10">
                <h4 className="text-sm font-medium mb-2 text-indigo-300">Tax Regime Selected</h4>
                <p className="text-sm"><span className="font-semibold text-indigo-300">{selectedRegime} Regime</span></p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button onClick={() => setCurrentStep(prev => Math.max(0, prev - 1))}
          disabled={currentStep === 0}
          className="flex items-center gap-2 px-5 py-2.5 border border-white/10 rounded-xl text-sm disabled:opacity-50 hover:border-white/20 transition-all">
          <ChevronLeft className="w-4 h-4" /> Previous
        </button>

        {currentStep < STEPS.length - 1 ? (
          <button onClick={() => setCurrentStep(prev => prev + 1)}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-all">
            Next <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button onClick={handleSubmit} disabled={submitting}
            className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 text-white rounded-xl text-sm font-semibold transition-all">
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            Submit for Assessment
          </button>
        )}
      </div>
    </div>
  );
}
