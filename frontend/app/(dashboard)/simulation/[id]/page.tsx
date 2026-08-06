'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { simulationApi, taxApi, mlApi } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import {
  ChevronRight, ChevronLeft, Check, Loader2, AlertCircle, FileText,
  Calculator, Building2, Shield, Send, Clock, AlertTriangle,
  Lightbulb, Table2, Receipt, Sparkles,
} from 'lucide-react';

const ITR_STEPS = [
  'Case Briefing', 'Financial Data', 'Income Classification',
  'Income Details', 'Deductions', 'Tax Computation',
  'Compliance', 'Review & Submit',
];

const GST_STEPS = [
  'Case Briefing', 'Business Data', 'GSTR-1 (Outward)',
  'GSTR-3B (Inward & ITC)', 'Tax Payment', 'Reconciliation',
  'Review & Submit',
];

const DEDUCTION_SECTIONS = ['80C', '80D', '80CCD(1B)', '24b', '80TTA', '80E', '80EE', '80EEA', '80DD', '80U', '80DDB', '80GG', '80G'];

interface CaseStudyDetail {
  id: string;
  tier: number;
  title: string;
  category: string;
  narrative: string;
  clientDetails: Record<string, unknown>;
  financialData: Record<string, unknown>;
  estimatedTime: number;
  currentAttempt: { id: string; status: string } | null;
  notices?: Array<Record<string, unknown>>;
}

export default function SimulationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [caseData, setCaseData] = useState<CaseStudyDetail | null>(null);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [startTime] = useState(Date.now());

  // Form state
  const [selectedSources, setSelectedSources] = useState<string[]>([]);
  const [salaryForm, setSalaryForm] = useState<Record<string, number | boolean>>({});
  const [deductionClassification, setDeductionClassification] = useState<Record<string, string>>({});
  const [selectedRegime, setSelectedRegime] = useState<'OLD' | 'NEW'>('OLD');
  const [taxResult, setTaxResult] = useState<Record<string, unknown> | null>(null);
  const [compliance, setCompliance] = useState({ interest234A: 0, interest234B: 0, interest234C: 0, penalty234F: 0 });
  const [noticeResponses, setNoticeResponses] = useState<Record<number, string>>({});
  const [noticeScores, setNoticeScores] = useState<Array<{ score: number; feedback: string } | null>>([]);
  const [mlHint, setMlHint] = useState<string | null>(null);
  const [hintLoading, setHintLoading] = useState(false);

  // GST state
  const [outwardSupplies, setOutwardSupplies] = useState<Array<Record<string, unknown>>>([]);
  const [inwardSupplies, setInwardSupplies] = useState<Array<Record<string, unknown>>>([]);
  const [gstCalc, setGstCalc] = useState<Record<string, number> | null>(null);

  const isGstCase = caseData?.category === 'GST' || caseData?.category === 'COMBINED';
  const steps = isGstCase ? GST_STEPS : ITR_STEPS;

  useEffect(() => {
    const init = async () => {
      try {
        const caseRes = await simulationApi.getCase(id);
        const data = caseRes.data.data as CaseStudyDetail;
        setCaseData(data);
        if (data.currentAttempt && data.currentAttempt.status === 'IN_PROGRESS') {
          setAttemptId(data.currentAttempt.id);
        } else {
          const attemptRes = await simulationApi.startAttempt(id);
          setAttemptId(attemptRes.data.data.id);
        }
        const fin = data.financialData as Record<string, unknown>;
        if (fin.salary) setSalaryForm(fin.salary as Record<string, number | boolean>);
        if (fin.gst) {
          const gst = fin.gst as Record<string, unknown>;
          if (gst.outwardSupplies) setOutwardSupplies(gst.outwardSupplies as Array<Record<string, unknown>>);
          if (gst.inwardSupplies) setInwardSupplies(gst.inwardSupplies as Array<Record<string, unknown>>);
        }
        if (data.notices) setNoticeScores(new Array(data.notices.length).fill(null));
      } catch (err) {
        console.error('Failed to load case study', err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [id]);

  const calculateTax = useCallback(async () => {
    if (!caseData) return;
    try {
      const clientDetails = caseData.clientDetails as Record<string, unknown>;
      const fin = caseData.financialData as Record<string, unknown>;
      const deds = (fin.deductions as Array<{ description: string; amount: number }>) || [];
      const getAmount = (section: string) => deds.filter((d: { description: string; amount: number }) => deductionClassification[d.description] === section).reduce((acc: number, d: { description: string; amount: number }) => acc + d.amount, 0);
      const res = await taxApi.compare({
        assessmentYear: clientDetails.assessmentYear || 'AY_2025_26',
        age: (clientDetails.age as number) || 30,
        salary: salaryForm,
        deductions: { section80C: getAmount('80C'), section80D: getAmount('80D'), section80CCD1B: getAmount('80CCD(1B)') },
      });
      setTaxResult(res.data.data);
    } catch (err) { console.error('Tax calculation failed', err); }
  }, [caseData, salaryForm, deductionClassification]);

  const calculateGst = useCallback(() => {
    let outputTax = 0, cgstOutput = 0, sgstOutput = 0, igstOutput = 0;
    outwardSupplies.forEach(s => {
      const taxable = (s.quantity as number) * (s.unitPrice as number);
      const tax = taxable * ((s.gstRate as number) / 100);
      outputTax += tax;
      if (s.isInterState) { igstOutput += tax; } else { cgstOutput += tax / 2; sgstOutput += tax / 2; }
    });
    let inputTax = 0, cgstInput = 0, sgstInput = 0, igstInput = 0;
    inwardSupplies.forEach(p => {
      if (p.itcEligible === false) return;
      const taxable = (p.quantity as number) * (p.unitPrice as number);
      const tax = taxable * ((p.gstRate as number) / 100);
      inputTax += tax;
      if (p.isInterState) { igstInput += tax; } else { cgstInput += tax / 2; sgstInput += tax / 2; }
    });
    const fin = caseData?.financialData as Record<string, unknown>;
    const gstData = fin?.gst as { itcOpening?: Record<string, number>; tdsDeducted?: number } | undefined;
    const opening = gstData?.itcOpening || { cgst: 0, sgst: 0, igst: 0 };
    const tds = gstData?.tdsDeducted || 0;
    const cgstItc = cgstInput + (opening.cgst || 0);
    const sgstItc = sgstInput + (opening.sgst || 0);
    const igstItc = igstInput + (opening.igst || 0);
    const netCgst = Math.max(0, cgstOutput - cgstItc);
    const netSgst = Math.max(0, sgstOutput - sgstItc);
    const netIgst = Math.max(0, igstOutput - igstItc);
    const totalTaxLiability = netCgst + netSgst + netIgst;
    const totalItcAvailable = cgstItc + sgstItc + igstItc;
    const totalItcUsed = (cgstItc - Math.max(0, cgstItc - cgstOutput)) + (sgstItc - Math.max(0, sgstItc - sgstOutput)) + (igstItc - Math.max(0, igstItc - igstOutput));
    setGstCalc({
      totalOutward: outwardSupplies.reduce((a, s) => a + (s.quantity as number) * (s.unitPrice as number), 0),
      outputTax, cgstOutput, sgstOutput, igstOutput,
      totalInward: inwardSupplies.reduce((a, p) => a + (p.quantity as number) * (p.unitPrice as number), 0),
      inputTax, cgstInput, sgstInput, igstInput,
      cgstItc, sgstItc, igstItc, netCgst, netSgst, netIgst,
      totalTaxLiability, totalItcAvailable, totalItcUsed,
      itcCarriedForward: Math.max(0, cgstItc - cgstOutput) + Math.max(0, sgstItc - sgstOutput) + Math.max(0, igstItc - igstOutput),
      tdsDeducted: tds, netPayable: Math.max(0, totalTaxLiability - tds),
    });
  }, [outwardSupplies, inwardSupplies, caseData]);

  useEffect(() => {
    if (!isGstCase && currentStep === 5) calculateTax();
    if (isGstCase && currentStep === 4) calculateGst();
  }, [currentStep, calculateTax, calculateGst, isGstCase]);

  useEffect(() => {
    setMlHint(null);
  }, [currentStep]);

  useEffect(() => {
    if (!attemptId) return;
    const saveData: Record<string, unknown> = { selectedSources, salaryForm, deductionClassification, selectedRegime, compliance, noticeResponses };
    if (isGstCase) { saveData.outwardSupplies = outwardSupplies; saveData.inwardSupplies = inwardSupplies; saveData.gstCalc = gstCalc; }
    simulationApi.saveStep(attemptId, currentStep, saveData).catch(() => {});
  }, [currentStep, attemptId, selectedSources, salaryForm, deductionClassification, selectedRegime, compliance, noticeResponses, outwardSupplies, inwardSupplies, gstCalc, isGstCase]);

  const fetchHint = async () => {
    if (hintLoading || !id) return;
    setHintLoading(true);
    setMlHint(null);
    try {
      const currentData: Record<string, unknown> = {
        selectedSources, salaryForm, deductionClassification, selectedRegime, compliance, noticeResponses,
      };
      if (isGstCase) { currentData.outwardSupplies = outwardSupplies; currentData.inwardSupplies = inwardSupplies; currentData.gstCalc = gstCalc; }
      const res = await mlApi.generateHint({
        wizardStep: steps[currentStep],
        caseId: id,
        currentData,
        useLlm: true,
      });
      setMlHint(res.data?.data?.hint || 'No hint available for this step.');
    } catch {
      setMlHint('Hint unavailable. Review the case briefing and financial data carefully.');
    } finally {
      setHintLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!attemptId || submitting) return;
    setSubmitting(true);
    try {
      const timeTaken = Math.floor((Date.now() - startTime) / 1000);
      const result = taxResult as Record<string, Record<string, number>> | null;
      const userAnswers: Record<string, unknown> = {
        selectedIncomeSources: selectedSources, incomeData: { salary: salaryForm },
        deductionClassification, selectedRegime,
        calculatedTax: result?.[selectedRegime.toLowerCase()]?.totalTaxLiability || 0,
        compliance, noticeResponses,
      };
      if (isGstCase) { userAnswers.outwardSupplies = outwardSupplies; userAnswers.inwardSupplies = inwardSupplies; userAnswers.gstCalc = gstCalc; }
      await simulationApi.submitAttempt(attemptId, userAnswers, timeTaken);
      router.push(`/simulation/${id}/result?attemptId=${attemptId}`);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { status?: number } };
      if (axiosErr.response?.status === 409 || axiosErr.response?.status === 500) {
        router.push(`/simulation/${id}/result?attemptId=${attemptId}`);
      } else {
        console.error('Submit failed', err);
      }
    } finally { setSubmitting(false); }
  };

  const handleNoticeResponse = async (noticeIndex: number) => {
    if (!attemptId || !noticeResponses[noticeIndex]) return;
    try {
      const res = await simulationApi.respondToNotice(attemptId, noticeIndex, noticeResponses[noticeIndex]);
      const scores = [...noticeScores]; scores[noticeIndex] = res.data.data; setNoticeScores(scores);
    } catch (err) { console.error('Notice response failed', err); }
  };

  if (loading) return (
    <div className="p-8 flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!caseData) return (
    <div className="p-8 text-center text-muted-foreground"><AlertCircle className="w-12 h-12 mx-auto mb-4" /><p>Case study not found</p></div>
  );

  const fin = caseData.financialData as Record<string, unknown>;
  const client = caseData.clientDetails as Record<string, unknown>;
  const deductions = (fin.deductions as Array<{ section: string; description: string; amount: number }>) || [];
  const notices = caseData.notices || [];

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto animate-fade-in">
      <Link href="/simulation" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
        <ChevronLeft className="w-4 h-4" /> Back to Case Studies
      </Link>
      <div className="glass-card rounded-2xl p-6 border border-white/15 shadow-xl mb-6">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">Tier {caseData.tier}</span>
          <span className={`text-xs px-2.5 py-1 rounded-full border ${caseData.category === 'ITR' ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' : caseData.category === 'GST' ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30' : 'bg-purple-500/20 text-purple-300 border-purple-500/30'}`}>{caseData.category}</span>
          <span className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="w-3 h-3" /> {caseData.estimatedTime} min</span>
        </div>
        <h1 className="text-xl font-bold">{caseData.title}</h1>
      </div>
      <div className="flex items-center gap-1 mb-6 overflow-x-auto pb-2">
        {steps.map((step, i) => (
          <div key={i} className="flex items-center flex-shrink-0">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${i < currentStep ? 'bg-green-600 text-white' : i === currentStep ? 'bg-indigo-600 text-white' : 'bg-white/10 text-muted-foreground'}`}>{i < currentStep ? <Check className="w-3.5 h-3.5" /> : i + 1}</div>
            {i < steps.length - 1 && <div className={`h-0.5 w-8 ${i < currentStep ? 'bg-green-600' : 'bg-white/10'}`} />}
          </div>
        ))}
      </div>
      <p className="text-center text-sm font-medium mb-6 text-indigo-300">{steps[currentStep]}</p>

      {/* ML Hint Section */}
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={fetchHint}
          disabled={hintLoading}
          className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 disabled:opacity-50 transition-colors"
        >
          {hintLoading ? (
            <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Getting AI hint...</>
          ) : (
            <><Sparkles className="w-3.5 h-3.5" /> Get AI hint for this step</>
          )}
        </button>
      </div>
      {mlHint && (
        <div className="glass-card rounded-xl p-4 border border-indigo-500/20 bg-indigo-500/5 mb-4">
          <div className="flex items-center gap-1.5 mb-1.5">
            <Lightbulb className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-medium text-indigo-300">AI Hint</span>
          </div>
          <p className="text-xs text-foreground/80 leading-relaxed">{mlHint}</p>
        </div>
      )}

      <div className="glass-card rounded-2xl p-6 border border-white/15 shadow-xl mb-6 min-h-[400px]">
        {currentStep === 0 && (
          <div>
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2"><FileText className="w-5 h-5 text-indigo-400" /> Case Briefing</h2>
            <p className="text-sm text-muted-foreground mb-6">Read the scenario carefully. You will need this information throughout the case study.</p>
            <div className="glass rounded-xl p-5 border border-white/10 mb-4">
              <div className="flex items-start gap-3 mb-4"><Building2 className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" /><div><h3 className="font-semibold text-sm mb-1">Client Profile</h3><div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-3"><div><span className="text-xs text-muted-foreground">Name:</span> <span className="text-sm font-medium">{client.name as string}</span></div><div><span className="text-xs text-muted-foreground">PAN:</span> <span className="text-sm font-mono">{client.pan as string}</span></div><div><span className="text-xs text-muted-foreground">Age:</span> <span className="text-sm">{(client.age as number) || 'N/A'}</span></div><div><span className="text-xs text-muted-foreground">Occupation:</span> <span className="text-sm">{client.occupation as string}</span></div><div><span className="text-xs text-muted-foreground">ITR Form:</span> <span className="text-sm">{(client.itrFormType as string)?.replace('_', '-')}</span></div>{(client.isGstRegistered as boolean) && <div><span className="text-xs text-muted-foreground">GSTIN:</span> <span className="text-sm font-mono text-xs">{client.gstin as string}</span></div>}</div></div></div>
            </div>
            <div className="glass rounded-xl p-5 border border-white/10"><h3 className="font-semibold text-sm mb-2 flex items-center gap-2"><Lightbulb className="w-4 h-4 text-amber-400" /> Scenario</h3><p className="text-sm leading-relaxed text-muted-foreground">{caseData.narrative}</p></div>
            {notices.length > 0 && <div className="glass rounded-xl p-4 border border-red-500/20 bg-red-500/5 mt-4"><h3 className="font-semibold text-sm mb-2 flex items-center gap-2 text-red-300"><AlertTriangle className="w-4 h-4" /> This case includes {notices.length} notice(s) to respond to</h3><p className="text-xs text-muted-foreground">You will need to draft responses to these notices as part of the assessment.</p></div>}
          </div>
        )}
        {currentStep === 1 && (
          <div>
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2"><Table2 className="w-5 h-5 text-indigo-400" /> {isGstCase ? 'Business Financial Data' : 'Financial Data Review'}</h2>
            <p className="text-sm text-muted-foreground mb-6">Review the client&apos;s financial data. This is the data you&apos;ll use for filing.</p>
            {(fin.salary as object) && <div className="mb-4"><h3 className="text-sm font-semibold mb-3 text-indigo-300">Salary Details</h3><div className="grid grid-cols-2 md:grid-cols-3 gap-3">{Object.entries(fin.salary as Record<string, number | boolean>).map(([key, val]) => (<div key={key} className="glass rounded-lg p-3 border border-white/10"><div className="text-xs text-muted-foreground capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</div><div className="text-sm font-bold mt-0.5">{typeof val === 'boolean' ? (val ? 'Yes' : 'No') : formatCurrency(val as number)}</div></div>))}</div></div>}
            {(fin.houseProperty as object) && <div className="mb-4"><h3 className="text-sm font-semibold mb-3 text-indigo-300">House Property</h3><div className="space-y-2">{(fin.houseProperty as Array<Record<string, unknown>>).map((hp, i) => (<div key={i} className="glass rounded-lg p-3 border border-white/10"><div className="grid grid-cols-2 md:grid-cols-4 gap-3">{Object.entries(hp).map(([key, val]) => (<div key={key}><div className="text-xs text-muted-foreground capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</div><div className="text-sm font-medium">{typeof val === 'string' ? val : formatCurrency(val as number)}</div></div>))}</div></div>))}</div></div>}
            {(fin.capitalGains as object) && <div className="mb-4"><h3 className="text-sm font-semibold mb-3 text-indigo-300">Capital Gains</h3><div className="space-y-2">{(fin.capitalGains as Array<Record<string, unknown>>).map((cg, i) => (<div key={i} className="glass rounded-lg p-3 border border-white/10"><div className="grid grid-cols-2 md:grid-cols-4 gap-3">{Object.entries(cg).map(([key, val]) => (<div key={key}><div className="text-xs text-muted-foreground capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</div><div className="text-sm font-medium">{typeof val === 'string' ? val : formatCurrency(val as number)}</div></div>))}</div></div>))}</div></div>}
            {(fin.otherSources as object) && <div className="mb-4"><h3 className="text-sm font-semibold mb-3 text-indigo-300">Other Sources Income</h3><div className="grid grid-cols-2 md:grid-cols-4 gap-3">{Object.entries(fin.otherSources as Record<string, number>).map(([key, val]) => (<div key={key} className="glass rounded-lg p-3 border border-white/10"><div className="text-xs text-muted-foreground capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</div><div className="text-sm font-bold">{formatCurrency(val)}</div></div>))}</div></div>}
            {(fin.businessIncome as object) && <div className="mb-4"><h3 className="text-sm font-semibold mb-3 text-indigo-300">Business Income</h3><div className="glass rounded-lg p-3 border border-white/10">{Object.entries(fin.businessIncome as Record<string, unknown>).map(([key, val]) => (<div key={key} className="flex justify-between text-sm py-1"><span className="text-muted-foreground capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span><span className="font-medium">{typeof val === 'string' ? val : formatCurrency(val as number)}</span></div>))}</div></div>}
            {deductions.length > 0 && <div className="mb-4"><h3 className="text-sm font-semibold mb-3 text-indigo-300">Deductions to Classify</h3><div className="space-y-2">{deductions.map((d) => (<div key={d.description} className="glass rounded-lg p-3 border border-white/10 flex justify-between items-center"><div><span className="text-sm font-medium">{d.description}</span><span className="text-xs text-muted-foreground ml-2">(you&apos;ll classify in Step 4)</span></div><span className="text-sm font-bold text-indigo-300">{formatCurrency(d.amount)}</span></div>))}</div></div>}
            {isGstCase && (fin.gst as object) && <div className="mb-4"><h3 className="text-sm font-semibold mb-3 text-cyan-300">GST Data</h3><div className="space-y-3"><div className="glass rounded-lg p-3 border border-white/10 overflow-x-auto"><h4 className="text-xs font-medium text-muted-foreground mb-2">Outward Supplies</h4><table className="w-full text-xs"><thead><tr className="text-muted-foreground"><th className="text-left py-1">Description</th><th className="text-right py-1">Qty</th><th className="text-right py-1">Unit Price</th><th className="text-right py-1">GST%</th><th className="text-center py-1">Inter-State</th></tr></thead><tbody>{((fin.gst as Record<string, unknown>).outwardSupplies as Array<Record<string, unknown>> || []).map((s: Record<string, unknown>, i: number) => (<tr key={i} className="border-t border-white/5"><td className="py-1.5">{s.description as string}</td><td className="text-right">{s.quantity as number}</td><td className="text-right">{formatCurrency(s.unitPrice as number)}</td><td className="text-right">{s.gstRate as number}%</td><td className="text-center">{s.isInterState ? 'Yes' : 'No'}</td></tr>))}</tbody></table></div><div className="glass rounded-lg p-3 border border-white/10 overflow-x-auto"><h4 className="text-xs font-medium text-muted-foreground mb-2">Inward Supplies</h4><table className="w-full text-xs"><thead><tr className="text-muted-foreground"><th className="text-left py-1">Description</th><th className="text-right py-1">Qty</th><th className="text-right py-1">Unit Price</th><th className="text-right py-1">GST%</th><th className="text-center py-1">ITC Eligible</th></tr></thead><tbody>{((fin.gst as Record<string, unknown>).inwardSupplies as Array<Record<string, unknown>> || []).map((p: Record<string, unknown>, i: number) => (<tr key={i} className="border-t border-white/5"><td className="py-1.5">{p.description as string}</td><td className="text-right">{p.quantity as number}</td><td className="text-right">{formatCurrency(p.unitPrice as number)}</td><td className="text-right">{p.gstRate as number}%</td><td className="text-center">{p.itcEligible === false ? 'No' : 'Yes'}</td></tr>))}</tbody></table></div></div></div>}
            <div className="grid grid-cols-2 gap-3">{fin.tds !== undefined && <div className="glass rounded-lg p-3 border border-white/10"><div className="text-xs text-muted-foreground">TDS Deducted</div><div className="text-sm font-bold">{formatCurrency(fin.tds as number)}</div></div>}{fin.advanceTaxPaid !== undefined && <div className="glass rounded-lg p-3 border border-white/10"><div className="text-xs text-muted-foreground">Advance Tax Paid</div><div className="text-sm font-bold">{formatCurrency(fin.advanceTaxPaid as number)}</div></div>}</div>
          </div>
        )}
        {currentStep === 2 && !isGstCase && (
          <div><h2 className="text-lg font-semibold mb-2">Income Classification</h2><p className="text-sm text-muted-foreground mb-6">Based on the case scenario, select all applicable income sources for this client.</p><div className="grid grid-cols-2 gap-4">{[{ key: 'SALARY', label: 'Salary Income', desc: 'Employment income, allowances' },{ key: 'HOUSE_PROPERTY', label: 'House Property', desc: 'Rental income or notional rent' },{ key: 'CAPITAL_GAINS', label: 'Capital Gains', desc: 'Profit from selling assets' },{ key: 'BUSINESS', label: 'Business/Profession', desc: 'Self-employment income' },{ key: 'OTHER_SOURCES', label: 'Other Sources', desc: 'Interest, dividends, etc.' }].map((source) => (<button key={source.key} onClick={() => setSelectedSources(prev => prev.includes(source.key) ? prev.filter(s => s !== source.key) : [...prev, source.key])} className={`p-4 rounded-xl border text-left transition-all ${selectedSources.includes(source.key) ? 'bg-indigo-600/20 border-indigo-500/50 text-indigo-100' : 'bg-white/5 border-white/10 hover:border-white/20'}`}><div className="font-medium text-sm mb-1">{source.label}</div><div className="text-xs text-muted-foreground">{source.desc}</div></button>))}</div></div>
        )}
        {currentStep === 2 && isGstCase && (
          <div><h2 className="text-lg font-semibold mb-2 flex items-center gap-2"><Receipt className="w-5 h-5 text-cyan-400" /> GSTR-1: Outward Supplies</h2><p className="text-sm text-muted-foreground mb-6">Review and verify the outward supplies data for GSTR-1 filing.</p><div className="glass rounded-xl p-4 border border-white/10 overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-muted-foreground text-xs"><th className="text-left py-2">Description</th><th className="text-right py-2">Taxable Value</th><th className="text-right py-2">GST Rate</th><th className="text-right py-2">Output Tax</th><th className="text-center py-2">Type</th></tr></thead><tbody>{outwardSupplies.map((s, i) => { const taxable = (s.quantity as number) * (s.unitPrice as number); const tax = taxable * ((s.gstRate as number) / 100); return <tr key={i} className="border-t border-white/5"><td className="py-2">{s.description as string}</td><td className="text-right">{formatCurrency(taxable)}</td><td className="text-right">{s.gstRate as number}%</td><td className="text-right font-medium">{formatCurrency(tax)}</td><td className="text-center text-xs">{(s.supplyType as string) || (s.isInterState ? 'IGST' : 'CGST+SGST')}</td></tr>; })}</tbody></table></div></div>
        )}
        {currentStep === 3 && !isGstCase && (
          <div><h2 className="text-lg font-semibold mb-2">Income Details</h2><p className="text-sm text-muted-foreground mb-6">Review and confirm the income details from the case scenario.</p>{fin.salary ? (<div className="grid grid-cols-2 gap-4">{Object.entries(fin.salary as Record<string, number | boolean>).map(([key, val]) => (<div key={key}><label className="block text-xs font-medium text-muted-foreground mb-1 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</label><input type={typeof val === 'boolean' ? 'text' : 'number'} value={salaryForm[key] !== undefined ? salaryForm[key] as string | number : val as string | number} onChange={(e) => setSalaryForm(prev => ({ ...prev, [key]: typeof val === 'boolean' ? e.target.value === 'true' : +e.target.value }))} className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-indigo-500 transition-all" /></div>))}</div>) : <div className="text-center py-12 text-muted-foreground text-sm">No salary income in this case. Review other income details from the Financial Data step.</div>}</div>
        )}
        {currentStep === 3 && isGstCase && (
          <div><h2 className="text-lg font-semibold mb-2 flex items-center gap-2"><Receipt className="w-5 h-5 text-cyan-400" /> GSTR-3B: Inward Supplies &amp; ITC</h2><p className="text-sm text-muted-foreground mb-6">Review inward supplies and calculate eligible ITC. Items marked as ITC ineligible under §17(5) should be excluded.</p><div className="glass rounded-xl p-4 border border-white/10 overflow-x-auto mb-4"><table className="w-full text-sm"><thead><tr className="text-muted-foreground text-xs"><th className="text-left py-2">Description</th><th className="text-right py-2">Taxable Value</th><th className="text-right py-2">GST Rate</th><th className="text-right py-2">Input Tax</th><th className="text-center py-2">ITC Eligible?</th></tr></thead><tbody>{inwardSupplies.map((p, i) => { const taxable = (p.quantity as number) * (p.unitPrice as number); const tax = taxable * ((p.gstRate as number) / 100); const eligible = p.itcEligible !== false; return <tr key={i} className={`border-t border-white/5 ${!eligible ? 'opacity-50' : ''}`}><td className="py-2">{p.description as string}</td><td className="text-right">{formatCurrency(taxable)}</td><td className="text-right">{p.gstRate as number}%</td><td className="text-right font-medium">{formatCurrency(tax)}</td><td className="text-center"><span className={`text-xs px-2 py-0.5 rounded ${eligible ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}>{eligible ? 'Yes' : 'No (§17(5))'}</span></td></tr>; })}</tbody></table></div><div className="glass rounded-xl p-4 border border-amber-500/20 bg-amber-500/5"><p className="text-xs text-amber-200"><strong>Note:</strong> ITC is blocked under Section 17(5) for: motor vehicles (unless used for business), food and beverages, club memberships, and personal consumption items.</p></div></div>
        )}
        {currentStep === 4 && !isGstCase && (
          <div><h2 className="text-lg font-semibold mb-2 flex items-center gap-2"><Shield className="w-5 h-5 text-indigo-400" /> Deduction Classification</h2><p className="text-sm text-muted-foreground mb-6">For each deduction item, select the correct Income Tax section.</p>{deductions.length > 0 ? (<div className="space-y-4">{deductions.map((d) => (<div key={d.description} className="glass rounded-xl p-4 border border-white/10"><div className="flex items-center justify-between mb-3"><div><p className="font-medium text-sm">{d.description}</p><p className="text-xs text-indigo-400 font-semibold">{formatCurrency(d.amount)}</p></div></div><div className="grid grid-cols-4 md:grid-cols-7 gap-2">{DEDUCTION_SECTIONS.map((sec) => (<button key={sec} onClick={() => setDeductionClassification(prev => ({ ...prev, [d.description]: sec }))} className={`px-2 py-1.5 rounded-lg text-xs border transition-all ${deductionClassification[d.description] === sec ? 'bg-indigo-600/20 border-indigo-500/50 text-indigo-300 font-medium' : 'border-white/10 text-muted-foreground hover:border-white/20'}`}>{sec}</button>))}</div></div>))}</div>) : <div className="text-center py-12 text-muted-foreground">No deductions in this case</div>}</div>
        )}
        {currentStep === 4 && isGstCase && gstCalc && (
          <div><h2 className="text-lg font-semibold mb-2 flex items-center gap-2"><Calculator className="w-5 h-5 text-cyan-400" /> Tax Payment Calculation</h2><p className="text-sm text-muted-foreground mb-6">Review the GST tax liability calculation.</p><div className="space-y-3"><div className="glass rounded-xl p-4 border border-white/10"><h3 className="text-sm font-semibold mb-3 text-cyan-300">Output Tax (GSTR-1)</h3><div className="grid grid-cols-3 gap-3"><div className="text-center"><div className="text-xs text-muted-foreground">CGST</div><div className="text-sm font-bold">{formatCurrency(gstCalc.cgstOutput)}</div></div><div className="text-center"><div className="text-xs text-muted-foreground">SGST</div><div className="text-sm font-bold">{formatCurrency(gstCalc.sgstOutput)}</div></div><div className="text-center"><div className="text-xs text-muted-foreground">IGST</div><div className="text-sm font-bold">{formatCurrency(gstCalc.igstOutput)}</div></div></div><div className="text-right mt-2 text-sm font-bold text-cyan-300">Total: {formatCurrency(gstCalc.outputTax)}</div></div><div className="glass rounded-xl p-4 border border-white/10"><h3 className="text-sm font-semibold mb-3 text-green-300">Input Tax Credit (ITC)</h3><div className="grid grid-cols-3 gap-3"><div className="text-center"><div className="text-xs text-muted-foreground">CGST ITC</div><div className="text-sm font-bold">{formatCurrency(gstCalc.cgstItc)}</div></div><div className="text-center"><div className="text-xs text-muted-foreground">SGST ITC</div><div className="text-sm font-bold">{formatCurrency(gstCalc.sgstItc)}</div></div><div className="text-center"><div className="text-xs text-muted-foreground">IGST ITC</div><div className="text-sm font-bold">{formatCurrency(gstCalc.igstItc)}</div></div></div><div className="text-right mt-2 text-sm font-bold text-green-300">Total ITC: {formatCurrency(gstCalc.totalItcAvailable)}</div></div><div className="glass rounded-xl p-4 border border-indigo-500/30 bg-indigo-500/5"><div className="flex justify-between items-center"><span className="text-sm font-semibold">Net Tax Liability</span><span className="text-2xl font-black text-indigo-300">{formatCurrency(gstCalc.totalTaxLiability)}</span></div><div className="flex justify-between items-center mt-2"><span className="text-xs text-muted-foreground">TDS Deducted</span><span className="text-sm font-medium">{formatCurrency(gstCalc.tdsDeducted)}</span></div><div className="flex justify-between items-center mt-1"><span className="text-xs text-muted-foreground">ITC Carried Forward</span><span className="text-sm font-medium">{formatCurrency(gstCalc.itcCarriedForward)}</span></div><div className="flex justify-between items-center mt-2 pt-2 border-t border-white/10"><span className="text-sm font-bold">Net Payable</span><span className="text-lg font-bold text-red-300">{formatCurrency(gstCalc.netPayable)}</span></div></div></div></div>
        )}
        {currentStep === 5 && !isGstCase && (
          <div><h2 className="text-lg font-semibold mb-2 flex items-center gap-2"><Calculator className="w-5 h-5 text-indigo-400" /> Tax Computation</h2><p className="text-sm text-muted-foreground mb-4">Select your tax regime and review the calculated tax liability.</p><div className="flex gap-4 mb-6">{(['OLD', 'NEW'] as const).map((regime) => (<button key={regime} onClick={() => setSelectedRegime(regime)} className={`flex-1 p-4 rounded-xl border transition-all ${selectedRegime === regime ? 'bg-indigo-600/20 border-indigo-500/50' : 'border-white/10 hover:border-white/20'}`}><div className="font-semibold mb-1">{regime} Regime</div><div className="text-xs text-muted-foreground">{regime === 'OLD' ? 'Higher rates, more deductions' : 'Lower rates, fewer deductions'}</div>{taxResult && <div className="mt-2 text-lg font-bold text-indigo-300">{formatCurrency((taxResult as Record<string, Record<string, number>>)[regime.toLowerCase()]?.totalTaxLiability || 0)}</div>}</button>))}</div>{taxResult && (<div className="space-y-2">{[{ label: 'Gross Salary', key: 'grossSalary' },{ label: 'HRA Exemption', key: 'hraExemption' },{ label: 'Standard Deduction', key: 'standardDeduction' },{ label: 'Net Salary', key: 'netSalaryIncome' },{ label: 'Total Deductions', key: 'totalDeductions' },{ label: 'Taxable Income', key: 'taxableIncome' },{ label: 'Tax + Cess', key: 'totalTaxLiability' }].map(({ label, key }) => { const regime = selectedRegime.toLowerCase(); const val = (taxResult as Record<string, Record<string, number>>)[regime]?.[key] || 0; return <div key={key} className="flex items-center justify-between py-1.5 border-b border-white/5 text-sm"><span className="text-muted-foreground">{label}</span><span className={`font-medium ${val < 0 ? 'text-green-400' : ''}`}>{formatCurrency(Math.abs(val))}{val < 0 ? ' (deduction)' : ''}</span></div>; })}</div>)}</div>
        )}
        {currentStep === 5 && isGstCase && (
          <div><h2 className="text-lg font-semibold mb-2">GSTR-1 vs GSTR-3B Reconciliation</h2><p className="text-sm text-muted-foreground mb-6">Verify that GSTR-1 and GSTR-3B figures match.</p>{gstCalc && (<div className="glass rounded-xl p-4 border border-white/10"><table className="w-full text-sm"><thead><tr className="text-muted-foreground text-xs"><th className="text-left py-2">Field</th><th className="text-right py-2">GSTR-1</th><th className="text-right py-2">GSTR-3B</th><th className="text-right py-2">Match?</th></tr></thead><tbody><tr className="border-t border-white/5"><td className="py-2">Total Taxable Value</td><td className="text-right">{formatCurrency(gstCalc.totalOutward)}</td><td className="text-right">{formatCurrency(gstCalc.totalOutward)}</td><td className="text-right text-green-400">✓</td></tr><tr className="border-t border-white/5"><td className="py-2">Total Output Tax</td><td className="text-right">{formatCurrency(gstCalc.outputTax)}</td><td className="text-right">{formatCurrency(gstCalc.outputTax)}</td><td className="text-right text-green-400">✓</td></tr><tr className="border-t border-white/5"><td className="py-2">ITC Claimed</td><td className="text-right">—</td><td className="text-right">{formatCurrency(gstCalc.totalItcUsed)}</td><td className="text-right text-muted-foreground">N/A</td></tr></tbody></table></div>)}</div>
        )}
        {currentStep === 6 && !isGstCase && (
          <div><h2 className="text-lg font-semibold mb-2 flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-amber-400" /> Compliance &amp; Interest</h2><p className="text-sm text-muted-foreground mb-6">Calculate interest and penalty based on the filing date and due date.</p><div className="glass rounded-xl p-4 border border-white/10 mb-4"><div className="grid grid-cols-2 gap-4"><div><label className="block text-xs font-medium text-muted-foreground mb-1">Filing Date</label><div className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm">{(fin.filingDate as string) || 'N/A'}</div></div><div><label className="block text-xs font-medium text-muted-foreground mb-1">Due Date</label><div className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm">{(fin.dueDate as string) || 'N/A'}</div></div></div></div><div className="space-y-3">{[{ key: 'interest234A', label: '§234A Interest (Late Filing)', desc: '1% per month on unpaid tax from due date' },{ key: 'interest234B', label: '§234B Interest (Advance Tax Default)', desc: '1% per month if advance tax < 90%' },{ key: 'interest234C', label: '§234C Interest (Advance Tax Deferment)', desc: '1% per month on installment shortfall' },{ key: 'penalty234F', label: '§234F Penalty (Late Filing Fee)', desc: '₹5,000 before Dec, ₹10,000 after' }].map(({ key, label, desc }) => (<div key={key} className="glass rounded-xl p-4 border border-white/10"><div className="flex items-center justify-between mb-2"><div><p className="font-medium text-sm">{label}</p><p className="text-xs text-muted-foreground">{desc}</p></div><input type="number" value={compliance[key as keyof typeof compliance]} onChange={(e) => setCompliance(prev => ({ ...prev, [key]: +e.target.value }))} className="w-32 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-right focus:outline-none focus:border-indigo-500" /></div></div>))}</div>{notices.length > 0 && (<div className="mt-6"><h3 className="text-sm font-semibold mb-3 text-red-300 flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Notice Responses ({notices.length})</h3><div className="space-y-3">{notices.map((notice, idx) => (<div key={idx} className="glass rounded-xl p-4 border border-red-500/20 bg-red-500/5"><p className="text-sm font-medium">{(notice.type as string)?.replace(/_/g, ' ')}</p><p className="text-xs text-muted-foreground mt-1 mb-3">{notice.description as string}</p><textarea value={noticeResponses[idx] || ''} onChange={e => setNoticeResponses(prev => ({ ...prev, [idx]: e.target.value }))} placeholder="Draft your response to this notice..." className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-indigo-500 min-h-[80px] resize-none mb-2" /><div className="flex items-center justify-between"><button onClick={() => handleNoticeResponse(idx)} disabled={!noticeResponses[idx]} className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-xs font-medium transition-all"><Send className="w-3.5 h-3.5" /> Submit Response</button>{noticeScores[idx] && <span className={`text-xs px-2 py-1 rounded ${noticeScores[idx]!.score >= 70 ? 'bg-green-500/20 text-green-300' : 'bg-amber-500/20 text-amber-300'}`}>Score: {noticeScores[idx]!.score}/100 — {noticeScores[idx]!.feedback}</span>}</div></div>))}</div></div>)}</div>
        )}
        {currentStep === 6 && isGstCase && (
          <div><h2 className="text-lg font-semibold mb-2">Review &amp; Submit</h2><p className="text-sm text-muted-foreground mb-6">Review all GST filing details before submission.</p>{gstCalc && (<div className="glass rounded-xl p-4 border border-white/10"><div className="space-y-1 text-sm"><div className="flex justify-between"><span className="text-muted-foreground">Total Outward Supplies</span><span className="font-medium">{formatCurrency(gstCalc.totalOutward)}</span></div><div className="flex justify-between"><span className="text-muted-foreground">Total Output Tax</span><span className="font-medium">{formatCurrency(gstCalc.outputTax)}</span></div><div className="flex justify-between"><span className="text-muted-foreground">Total ITC Available</span><span className="font-medium">{formatCurrency(gstCalc.totalItcAvailable)}</span></div><div className="flex justify-between"><span className="text-muted-foreground">ITC Used</span><span className="font-medium">{formatCurrency(gstCalc.totalItcUsed)}</span></div><div className="flex justify-between"><span className="text-muted-foreground">ITC Carried Forward</span><span className="font-medium">{formatCurrency(gstCalc.itcCarriedForward)}</span></div><div className="flex justify-between pt-2 border-t border-white/10"><span className="font-bold">Net Tax Payable</span><span className="font-bold text-red-300">{formatCurrency(gstCalc.netPayable)}</span></div></div></div>)}</div>
        )}
        {currentStep === 7 && !isGstCase && (
          <div><h2 className="text-lg font-semibold mb-2">Review &amp; Submit</h2><p className="text-sm text-muted-foreground mb-6">Review your answers before submitting for assessment.</p><div className="space-y-4"><div className="glass rounded-xl p-4 border border-white/10"><h4 className="text-sm font-medium mb-2 text-indigo-300">Selected Income Sources</h4><div className="flex flex-wrap gap-2">{selectedSources.map(s => <span key={s} className="text-xs px-2 py-1 rounded bg-indigo-600/20 text-indigo-300">{s}</span>)}</div></div><div className="glass rounded-xl p-4 border border-white/10"><h4 className="text-sm font-medium mb-2 text-indigo-300">Deduction Classification</h4>{Object.entries(deductionClassification).length > 0 ? (<div className="space-y-1">{Object.entries(deductionClassification).map(([desc, section]) => <div key={desc} className="flex justify-between text-sm"><span className="text-muted-foreground">{desc}</span><span className="font-medium text-amber-300">{section}</span></div>)}</div>) : <p className="text-xs text-muted-foreground">No deductions classified</p>}</div><div className="glass rounded-xl p-4 border border-white/10"><h4 className="text-sm font-medium mb-2 text-indigo-300">Tax Regime &amp; Compliance</h4><div className="space-y-1 text-sm"><div className="flex justify-between"><span className="text-muted-foreground">Selected Regime</span><span className="font-semibold text-indigo-300">{selectedRegime}</span></div><div className="flex justify-between"><span className="text-muted-foreground">§234A Interest</span><span>{formatCurrency(compliance.interest234A)}</span></div><div className="flex justify-between"><span className="text-muted-foreground">§234B Interest</span><span>{formatCurrency(compliance.interest234B)}</span></div><div className="flex justify-between"><span className="text-muted-foreground">§234C Interest</span><span>{formatCurrency(compliance.interest234C)}</span></div><div className="flex justify-between"><span className="text-muted-foreground">§234F Penalty</span><span>{formatCurrency(compliance.penalty234F)}</span></div></div></div>{notices.length > 0 && <div className="glass rounded-xl p-4 border border-white/10"><h4 className="text-sm font-medium mb-2 text-red-300">Notice Responses</h4><div className="space-y-2">{notices.map((_, idx) => <div key={idx} className="flex justify-between text-sm"><span className="text-muted-foreground">Notice {idx + 1}</span><span className={`font-medium ${noticeScores[idx] ? 'text-green-300' : noticeResponses[idx] ? 'text-amber-300' : 'text-red-300'}`}>{noticeScores[idx] ? `Scored ${noticeScores[idx]!.score}/100` : noticeResponses[idx] ? 'Drafted (not submitted)' : 'Not responded'}</span></div>)}</div></div>}</div></div>
        )}
        {currentStep === 7 && isGstCase && (
          <div><h2 className="text-lg font-semibold mb-2">Final Review</h2><p className="text-sm text-muted-foreground mb-6">Confirm all details before submitting for assessment.</p>{gstCalc && (<div className="glass rounded-xl p-4 border border-white/10"><div className="space-y-1 text-sm"><div className="flex justify-between"><span className="text-muted-foreground">Total Output Tax</span><span className="font-medium">{formatCurrency(gstCalc.outputTax)}</span></div><div className="flex justify-between"><span className="text-muted-foreground">Total ITC Used</span><span className="font-medium">{formatCurrency(gstCalc.totalItcUsed)}</span></div><div className="flex justify-between pt-2 border-t border-white/10"><span className="font-bold">Net Payable</span><span className="font-bold text-red-300">{formatCurrency(gstCalc.netPayable)}</span></div></div></div>)}</div>
        )}
      </div>
      <div className="flex items-center justify-between">
        <button onClick={() => setCurrentStep(prev => Math.max(0, prev - 1))} disabled={currentStep === 0} className="flex items-center gap-2 px-5 py-2.5 border border-white/10 rounded-xl text-sm disabled:opacity-50 hover:border-white/20 transition-all"><ChevronLeft className="w-4 h-4" /> Previous</button>
        {currentStep < steps.length - 1 ? (<button onClick={() => setCurrentStep(prev => prev + 1)} className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-all">Next <ChevronRight className="w-4 h-4" /></button>) : (<button onClick={handleSubmit} disabled={submitting} className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 text-white rounded-xl text-sm font-semibold transition-all">{submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}Submit for Assessment</button>)}
      </div>
    </div>
  );
}
