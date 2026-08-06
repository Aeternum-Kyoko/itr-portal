'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { gstCasesApi } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import { ChevronRight, ChevronLeft, Check, Loader2, AlertCircle, Plus, Trash2, FileText, Calculator } from 'lucide-react';

const GST_STEPS = ['Business Details', 'Outward Supplies', 'Inward Supplies & ITC', 'Tax Calculation', 'Review & Submit'];

interface GstCaseData {
  id: string;
  title: string;
  description: string;
  returnType: string;
  difficulty: string;
  financialYear: string;
  gstin: string;
  businessName: string;
  businessType: string;
  isInterState: boolean;
  caseData: {
    supplies?: Array<{ description: string; hsn: string; quantity: number; unitPrice: number; gstRate: number; isInterState: boolean }>;
    purchases?: Array<{ description: string; hsn: string; quantity: number; unitPrice: number; gstRate: number; isInterState: boolean }>;
    itcOpening?: { cgst: number; sgst: number; igst: number };
    tdsDeducted?: number;
  };
  points: number;
}

interface SupplyEntry {
  description: string;
  hsn: string;
  quantity: number;
  unitPrice: number;
  gstRate: number;
  isInterState: boolean;
}

export default function GstPracticeCasePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [caseData, setCaseData] = useState<GstCaseData | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [startTime] = useState(Date.now());

  const [outwardSupplies, setOutwardSupplies] = useState<SupplyEntry[]>([]);
  const [inwardSupplies, setInwardSupplies] = useState<SupplyEntry[]>([]);
  const [itcOpening, setItcOpening] = useState({ cgst: 0, sgst: 0, igst: 0 });
  const [tdsDeducted, setTdsDeducted] = useState(0);
  const [calcResult, setCalcResult] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
        const res = await gstCasesApi.getById(id);
        const data = res.data.data as GstCaseData;
        setCaseData(data);

        // Pre-fill from case data
        if (data.caseData?.supplies) {
          setOutwardSupplies(data.caseData.supplies.map(s => ({ ...s })));
        }
        if (data.caseData?.purchases) {
          setInwardSupplies(data.caseData.purchases.map(p => ({ ...p })));
        }
        if (data.caseData?.itcOpening) {
          setItcOpening(data.caseData.itcOpening);
        }
        if (data.caseData?.tdsDeducted) {
          setTdsDeducted(data.caseData.tdsDeducted);
        }
      } catch (err) {
        console.error('Failed to load GST case', err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [id]);

  const calculateGst = useCallback(() => {
    let totalOutward = 0;
    let outputTax = 0;
    let cgstOutput = 0, sgstOutput = 0, igstOutput = 0;

    outwardSupplies.forEach(s => {
      const taxable = s.quantity * s.unitPrice;
      const tax = taxable * (s.gstRate / 100);
      totalOutward += taxable;
      outputTax += tax;
      if (s.isInterState) {
        igstOutput += tax;
      } else {
        cgstOutput += tax / 2;
        sgstOutput += tax / 2;
      }
    });

    let totalInward = 0;
    let inputTax = 0;
    let cgstInput = 0, sgstInput = 0, igstInput = 0;

    inwardSupplies.forEach(p => {
      const taxable = p.quantity * p.unitPrice;
      const tax = taxable * (p.gstRate / 100);
      totalInward += taxable;
      inputTax += tax;
      if (p.isInterState) {
        igstInput += tax;
      } else {
        cgstInput += tax / 2;
        sgstInput += tax / 2;
      }
    });

    // ITC available = input tax + opening ITC
    const cgstItc = cgstInput + itcOpening.cgst;
    const sgstItc = sgstInput + itcOpening.sgst;
    const igstItc = igstInput + itcOpening.igst;

    // Net tax liability
    let netCgst = Math.max(0, cgstOutput - cgstItc);
    let netSgst = Math.max(0, sgstOutput - sgstItc);
    let netIgst = Math.max(0, igstOutput - igstItc);

    // ITC leftover
    const cgstLeftover = Math.max(0, cgstItc - cgstOutput);
    const sgstLeftover = Math.max(0, sgstItc - sgstOutput);
    const igstLeftover = Math.max(0, igstItc - igstOutput);

    const totalTaxLiability = netCgst + netSgst + netIgst;
    const totalItcAvailable = cgstItc + sgstItc + igstItc;
    const totalItcUsed = (cgstItc - cgstLeftover) + (sgstItc - sgstLeftover) + (igstItc - igstLeftover);

    setCalcResult({
      totalOutward,
      outputTax,
      cgstOutput, sgstOutput, igstOutput,
      totalInward,
      inputTax,
      cgstInput, sgstInput, igstInput,
      cgstItc, sgstItc, igstItc,
      netCgst, netSgst, netIgst,
      totalTaxLiability,
      totalItcAvailable,
      totalItcUsed,
      itcCarriedForward: cgstLeftover + sgstLeftover + igstLeftover,
      tdsDeducted,
      netPayable: Math.max(0, totalTaxLiability - tdsDeducted),
    });
  }, [outwardSupplies, inwardSupplies, itcOpening, tdsDeducted]);

  useEffect(() => {
    if (currentStep === 3) calculateGst();
  }, [currentStep, calculateGst]);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const timeTaken = Math.floor((Date.now() - startTime) / 1000);
      // For now, redirect to a result page with query params
      // TODO: Create GST attempt submission endpoint
      const userAnswers = {
        outwardSupplies,
        inwardSupplies,
        itcOpening,
        tdsDeducted,
        calcResult,
      };
      // Store in sessionStorage as fallback until backend GST attempt endpoint exists
      sessionStorage.setItem(`gst_attempt_${id}`, JSON.stringify({ userAnswers, timeTaken }));
      router.push(`/practice/gst/${id}/result`);
    } catch (err) {
      console.error('Submit failed', err);
    } finally {
      setSubmitting(false);
    }
  };

  const addSupply = (type: 'outward' | 'inward') => {
    const newSupply: SupplyEntry = { description: '', hsn: '', quantity: 1, unitPrice: 0, gstRate: 18, isInterState: caseData?.isInterState || false };
    if (type === 'outward') setOutwardSupplies(prev => [...prev, newSupply]);
    else setInwardSupplies(prev => [...prev, newSupply]);
  };

  const removeSupply = (type: 'outward' | 'inward', index: number) => {
    if (type === 'outward') setOutwardSupplies(prev => prev.filter((_, i) => i !== index));
    else setInwardSupplies(prev => prev.filter((_, i) => i !== index));
  };

  const updateSupply = (type: 'outward' | 'inward', index: number, field: keyof SupplyEntry, value: string | number | boolean) => {
    const setter = type === 'outward' ? setOutwardSupplies : setInwardSupplies;
    setter(prev => prev.map((s, i) => i === index ? { ...s, [field]: value } : s));
  };

  if (loading) return (
    <div className="p-8 flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!caseData) return (
    <div className="p-8 text-center text-muted-foreground">
      <AlertCircle className="w-12 h-12 mx-auto mb-4" />
      <p>GST case not found</p>
    </div>
  );

  return (
    <div className="p-8 max-w-4xl mx-auto animate-fade-in">
      {/* Case Header */}
      <div className="glass rounded-2xl p-6 border border-white/10 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold mb-1">{caseData.title}</h1>
            <p className="text-sm text-muted-foreground">{caseData.description}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                {caseData.returnType.replace('GSTR_', 'GSTR-')}
              </span>
              <span className="text-xs text-muted-foreground">FY {caseData.financialYear}</span>
            </div>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">{caseData.difficulty}</span>
        </div>
      </div>

      {/* Step Progress */}
      <div className="flex items-center gap-2 mb-8">
        {GST_STEPS.map((step, i) => (
          <div key={i} className="flex items-center flex-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${i < currentStep ? 'bg-green-600 text-white' : i === currentStep ? 'bg-cyan-600 text-white' : 'bg-white/10 text-muted-foreground'}`}>
              {i < currentStep ? <Check className="w-4 h-4" /> : i + 1}
            </div>
            {i < GST_STEPS.length - 1 && (
              <div className={`h-0.5 flex-1 mx-2 ${i < currentStep ? 'bg-green-600' : 'bg-white/10'}`} />
            )}
          </div>
        ))}
      </div>
      <p className="text-center text-sm font-medium mb-6 text-cyan-300">{GST_STEPS[currentStep]}</p>

      {/* Step Content */}
      <div className="glass rounded-2xl p-6 border border-white/10 mb-6 min-h-[400px]">

        {/* Step 0: Business Details */}
        {currentStep === 0 && (
          <div>
            <h2 className="text-lg font-semibold mb-2">Business Details</h2>
            <p className="text-sm text-muted-foreground mb-6">Review the business information for this GST return filing case.</p>
            <div className="grid grid-cols-2 gap-4">
              <div className="glass rounded-xl p-4 border border-white/10">
                <label className="block text-xs font-medium text-muted-foreground mb-1">Business Name</label>
                <p className="text-sm font-medium">{caseData.businessName}</p>
              </div>
              <div className="glass rounded-xl p-4 border border-white/10">
                <label className="block text-xs font-medium text-muted-foreground mb-1">GSTIN</label>
                <p className="text-sm font-mono">{caseData.gstin}</p>
              </div>
              <div className="glass rounded-xl p-4 border border-white/10">
                <label className="block text-xs font-medium text-muted-foreground mb-1">Business Type</label>
                <p className="text-sm font-medium">{caseData.businessType}</p>
              </div>
              <div className="glass rounded-xl p-4 border border-white/10">
                <label className="block text-xs font-medium text-muted-foreground mb-1">Inter-State Supplies</label>
                <p className="text-sm font-medium">{caseData.isInterState ? 'Yes' : 'No'}</p>
              </div>
              <div className="glass rounded-xl p-4 border border-white/10">
                <label className="block text-xs font-medium text-muted-foreground mb-1">Return Type</label>
                <p className="text-sm font-medium">{caseData.returnType.replace('GSTR_', 'GSTR-')}</p>
              </div>
              <div className="glass rounded-xl p-4 border border-white/10">
                <label className="block text-xs font-medium text-muted-foreground mb-1">Financial Year</label>
                <p className="text-sm font-medium">{caseData.financialYear}</p>
              </div>
            </div>
          </div>
        )}

        {/* Step 1: Outward Supplies */}
        {currentStep === 1 && (
          <div>
            <h2 className="text-lg font-semibold mb-2">Outward Supplies (Sales)</h2>
            <p className="text-sm text-muted-foreground mb-6">Enter the details of all outward supplies made during the period.</p>
            <div className="space-y-3">
              {outwardSupplies.map((s, i) => (
                <div key={i} className="glass rounded-xl p-4 border border-white/10">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-muted-foreground">Supply #{i + 1}</span>
                    <button onClick={() => removeSupply('outward', i)} className="p-1 hover:bg-red-500/20 rounded-lg transition-colors">
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    <div className="col-span-2">
                      <label className="block text-xs text-muted-foreground mb-1">Description</label>
                      <input value={s.description} onChange={e => updateSupply('outward', i, 'description', e.target.value)}
                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-cyan-500" />
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1">HSN/SAC</label>
                      <input value={s.hsn} onChange={e => updateSupply('outward', i, 'hsn', e.target.value)}
                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-cyan-500" />
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1">Quantity</label>
                      <input type="number" value={s.quantity} onChange={e => updateSupply('outward', i, 'quantity', +e.target.value)}
                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-cyan-500" />
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1">Unit Price (₹)</label>
                      <input type="number" value={s.unitPrice} onChange={e => updateSupply('outward', i, 'unitPrice', +e.target.value)}
                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-cyan-500" />
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1">GST Rate (%)</label>
                      <select value={s.gstRate} onChange={e => updateSupply('outward', i, 'gstRate', +e.target.value)}
                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-cyan-500">
                        {[0, 5, 12, 18, 28].map(r => <option key={r} value={r}>{r}%</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1">Supply Type</label>
                      <div className="flex gap-2">
                        <button onClick={() => updateSupply('outward', i, 'isInterState', false)}
                          className={`flex-1 px-3 py-2 rounded-lg text-xs border transition-all ${!s.isInterState ? 'bg-cyan-600/20 border-cyan-500/50 text-cyan-300' : 'border-white/10 text-muted-foreground'}`}>Intra-State</button>
                        <button onClick={() => updateSupply('outward', i, 'isInterState', true)}
                          className={`flex-1 px-3 py-2 rounded-lg text-xs border transition-all ${s.isInterState ? 'bg-cyan-600/20 border-cyan-500/50 text-cyan-300' : 'border-white/10 text-muted-foreground'}`}>Inter-State</button>
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 text-right text-sm text-cyan-400 font-medium">
                    Taxable: {formatCurrency(s.quantity * s.unitPrice)} + Tax: {formatCurrency(s.quantity * s.unitPrice * s.gstRate / 100)}
                  </div>
                </div>
              ))}
              <button onClick={() => addSupply('outward')}
                className="w-full p-3 rounded-xl border border-dashed border-white/20 hover:border-cyan-500/40 text-sm text-muted-foreground hover:text-cyan-300 transition-all flex items-center justify-center gap-2">
                <Plus className="w-4 h-4" /> Add Outward Supply
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Inward Supplies & ITC */}
        {currentStep === 2 && (
          <div>
            <h2 className="text-lg font-semibold mb-2">Inward Supplies & ITC</h2>
            <p className="text-sm text-muted-foreground mb-6">Enter purchase details and opening Input Tax Credit balance.</p>

            {/* Opening ITC */}
            <div className="glass rounded-xl p-4 border border-white/10 mb-4">
              <h4 className="text-sm font-medium mb-3 text-cyan-300">Opening ITC Balance</h4>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">CGST (₹)</label>
                  <input type="number" value={itcOpening.cgst} onChange={e => setItcOpening(prev => ({ ...prev, cgst: +e.target.value }))}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-cyan-500" />
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">SGST (₹)</label>
                  <input type="number" value={itcOpening.sgst} onChange={e => setItcOpening(prev => ({ ...prev, sgst: +e.target.value }))}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-cyan-500" />
                </div>
                <div>
                  <label className="block text-xs text-muted-foreground mb-1">IGST (₹)</label>
                  <input type="number" value={itcOpening.igst} onChange={e => setItcOpening(prev => ({ ...prev, igst: +e.target.value }))}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-cyan-500" />
                </div>
              </div>
            </div>

            {/* TDS */}
            <div className="glass rounded-xl p-4 border border-white/10 mb-4">
              <label className="block text-xs text-muted-foreground mb-1">TDS Deducted (₹)</label>
              <input type="number" value={tdsDeducted} onChange={e => setTdsDeducted(+e.target.value)}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-cyan-500" />
            </div>

            {/* Inward Supplies */}
            <div className="space-y-3">
              {inwardSupplies.map((p, i) => (
                <div key={i} className="glass rounded-xl p-4 border border-white/10">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-muted-foreground">Purchase #{i + 1}</span>
                    <button onClick={() => removeSupply('inward', i)} className="p-1 hover:bg-red-500/20 rounded-lg transition-colors">
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    <div className="col-span-2">
                      <label className="block text-xs text-muted-foreground mb-1">Description</label>
                      <input value={p.description} onChange={e => updateSupply('inward', i, 'description', e.target.value)}
                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-cyan-500" />
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1">HSN/SAC</label>
                      <input value={p.hsn} onChange={e => updateSupply('inward', i, 'hsn', e.target.value)}
                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-cyan-500" />
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1">Quantity</label>
                      <input type="number" value={p.quantity} onChange={e => updateSupply('inward', i, 'quantity', +e.target.value)}
                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-cyan-500" />
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1">Unit Price (₹)</label>
                      <input type="number" value={p.unitPrice} onChange={e => updateSupply('inward', i, 'unitPrice', +e.target.value)}
                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-cyan-500" />
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1">GST Rate (%)</label>
                      <select value={p.gstRate} onChange={e => updateSupply('inward', i, 'gstRate', +e.target.value)}
                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-cyan-500">
                        {[0, 5, 12, 18, 28].map(r => <option key={r} value={r}>{r}%</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1">Purchase Type</label>
                      <div className="flex gap-2">
                        <button onClick={() => updateSupply('inward', i, 'isInterState', false)}
                          className={`flex-1 px-3 py-2 rounded-lg text-xs border transition-all ${!p.isInterState ? 'bg-cyan-600/20 border-cyan-500/50 text-cyan-300' : 'border-white/10 text-muted-foreground'}`}>Intra-State</button>
                        <button onClick={() => updateSupply('inward', i, 'isInterState', true)}
                          className={`flex-1 px-3 py-2 rounded-lg text-xs border transition-all ${p.isInterState ? 'bg-cyan-600/20 border-cyan-500/50 text-cyan-300' : 'border-white/10 text-muted-foreground'}`}>Inter-State</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              <button onClick={() => addSupply('inward')}
                className="w-full p-3 rounded-xl border border-dashed border-white/20 hover:border-cyan-500/40 text-sm text-muted-foreground hover:text-cyan-300 transition-all flex items-center justify-center gap-2">
                <Plus className="w-4 h-4" /> Add Inward Supply
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Tax Calculation */}
        {currentStep === 3 && calcResult && (
          <div>
            <h2 className="text-lg font-semibold mb-2 flex items-center gap-2"><Calculator className="w-5 h-5 text-cyan-400" /> Tax Calculation</h2>
            <p className="text-sm text-muted-foreground mb-6">Review the calculated GST liability for {caseData.returnType.replace('GSTR_', 'GSTR-')}.</p>

            <div className="space-y-4">
              {/* Output Tax */}
              <div className="glass rounded-xl p-4 border border-white/10">
                <h4 className="text-sm font-medium mb-3 text-cyan-300">Output Tax (from Outward Supplies)</h4>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">Total Outward Taxable Value</span><span className="font-medium">{formatCurrency(calcResult.totalOutward as number)}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">CGST Output</span><span className="font-medium">{formatCurrency(calcResult.cgstOutput as number)}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">SGST Output</span><span className="font-medium">{formatCurrency(calcResult.sgstOutput as number)}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">IGST Output</span><span className="font-medium">{formatCurrency(calcResult.igstOutput as number)}</span></div>
                  <div className="flex justify-between text-sm pt-1 border-t border-white/10"><span className="font-medium">Total Output Tax</span><span className="font-bold text-cyan-300">{formatCurrency(calcResult.outputTax as number)}</span></div>
                </div>
              </div>

              {/* Input Tax Credit */}
              <div className="glass rounded-xl p-4 border border-white/10">
                <h4 className="text-sm font-medium mb-3 text-green-300">Input Tax Credit Available</h4>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">Total Inward Taxable Value</span><span className="font-medium">{formatCurrency(calcResult.totalInward as number)}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">CGST ITC (incl. opening)</span><span className="font-medium">{formatCurrency(calcResult.cgstItc as number)}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">SGST ITC (incl. opening)</span><span className="font-medium">{formatCurrency(calcResult.sgstItc as number)}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">IGST ITC (incl. opening)</span><span className="font-medium">{formatCurrency(calcResult.igstItc as number)}</span></div>
                  <div className="flex justify-between text-sm pt-1 border-t border-white/10"><span className="font-medium">Total ITC Available</span><span className="font-bold text-green-300">{formatCurrency(calcResult.totalItcAvailable as number)}</span></div>
                </div>
              </div>

              {/* Net Liability */}
              <div className="glass rounded-xl p-4 border border-amber-500/20 bg-amber-500/5">
                <h4 className="text-sm font-medium mb-3 text-amber-300">Net Tax Liability</h4>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">Net CGST Payable</span><span className="font-medium">{formatCurrency(calcResult.netCgst as number)}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">Net SGST Payable</span><span className="font-medium">{formatCurrency(calcResult.netSgst as number)}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">Net IGST Payable</span><span className="font-medium">{formatCurrency(calcResult.netIgst as number)}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-muted-foreground">TDS Deducted</span><span className="font-medium">-{formatCurrency(calcResult.tdsDeducted as number)}</span></div>
                  <div className="flex justify-between text-sm pt-1 border-t border-white/10"><span className="font-bold">Net Tax Payable</span><span className="text-lg font-bold text-amber-400">{formatCurrency(calcResult.netPayable as number)}</span></div>
                  {(calcResult.itcCarriedForward as number) > 0 && (
                    <div className="flex justify-between text-sm"><span className="text-muted-foreground">ITC Carried Forward</span><span className="font-medium text-green-400">{formatCurrency(calcResult.itcCarriedForward as number)}</span></div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Review & Submit */}
        {currentStep === 4 && (
          <div>
            <h2 className="text-lg font-semibold mb-2">Review & Submit</h2>
            <p className="text-sm text-muted-foreground mb-6">Review your GST return filing before submitting for assessment.</p>
            <div className="space-y-4">
              <div className="glass rounded-xl p-4 border border-white/10">
                <h4 className="text-sm font-medium mb-2 text-cyan-300">Return Summary</h4>
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between"><span className="text-muted-foreground">Return Type</span><span className="font-medium">{caseData.returnType.replace('GSTR_', 'GSTR-')}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Business</span><span className="font-medium">{caseData.businessName}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Outward Supplies</span><span className="font-medium">{outwardSupplies.length} entries</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Inward Supplies</span><span className="font-medium">{inwardSupplies.length} entries</span></div>
                </div>
              </div>
              {calcResult && (
                <div className="glass rounded-xl p-4 border border-white/10">
                  <h4 className="text-sm font-medium mb-2 text-amber-300">Tax Summary</h4>
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between"><span className="text-muted-foreground">Total Output Tax</span><span className="font-medium">{formatCurrency(calcResult.outputTax as number)}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Total ITC Used</span><span className="font-medium">{formatCurrency(calcResult.totalItcUsed as number)}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Net Tax Payable</span><span className="font-bold text-amber-400">{formatCurrency(calcResult.netPayable as number)}</span></div>
                  </div>
                </div>
              )}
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

        {currentStep < GST_STEPS.length - 1 ? (
          <button onClick={() => setCurrentStep(prev => prev + 1)}
            className="flex items-center gap-2 px-5 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-sm font-medium transition-all">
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
