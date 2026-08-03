'use client';

import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/api';
import { ShieldAlert, Check, Loader2, Save, Sparkles, Settings } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface TaxRule {
  id: string;
  assessmentYear: 'AY_2024_25' | 'AY_2025_26';
  regime: 'OLD' | 'NEW';
  slabs: Array<{ min: number; max: number | string; rate: number }>;
  surchargeRules: Array<{ min: number; max: number | string; rate: number }>;
  cessRate: number;
  standardDeduction: number;
  section80CLimit: number;
  section80DLimit: { self: number; senior: number; parents: number; seniorParents: number };
  npsAdditionalLimit: number;
}

export default function AdminTaxRules() {
  const [rules, setRules] = useState<TaxRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRule, setSelectedRule] = useState<TaxRule | null>(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchRules = () => {
    setLoading(true);
    adminApi.getTaxRules()
      .then((res) => {
        setRules(res.data.data);
        if (res.data.data.length > 0) setSelectedRule(res.data.data[0]);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchRules();
  }, []);

  const handleUpdateField = (field: keyof TaxRule, value: any) => {
    if (!selectedRule) return;
    setSelectedRule({
      ...selectedRule,
      [field]: value
    });
  };

  const handleUpdate80DField = (key: keyof TaxRule['section80DLimit'], value: number) => {
    if (!selectedRule) return;
    setSelectedRule({
      ...selectedRule,
      section80DLimit: {
        ...selectedRule.section80DLimit,
        [key]: value
      }
    });
  };

  const handleUpdateSlab = (idx: number, field: 'min' | 'max' | 'rate', value: any) => {
    if (!selectedRule) return;
    const nextSlabs = [...selectedRule.slabs];
    let val = value;
    if (field === 'min' || field === 'rate') val = Number(value);
    if (field === 'max' && value !== 'Infinity' && value !== '') val = Number(value);
    nextSlabs[idx] = { ...nextSlabs[idx], [field]: val };
    setSelectedRule({ ...selectedRule, slabs: nextSlabs });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRule) return;

    setErrorMsg('');
    setSuccessMsg('');

    // Ensure slab format (correcting Infinity string representation if it's there)
    const formattedSlabs = selectedRule.slabs.map((slab) => ({
      ...slab,
      max: slab.max === 'Infinity' || slab.max === Infinity || slab.max === '' ? null : Number(slab.max)
    }));

    const formattedSurcharge = selectedRule.surchargeRules.map((rule) => ({
      ...rule,
      max: rule.max === 'Infinity' || rule.max === Infinity || rule.max === '' ? null : Number(rule.max)
    }));

    const payload = {
      ...selectedRule,
      cessRate: Number(selectedRule.cessRate),
      standardDeduction: Number(selectedRule.standardDeduction),
      section80CLimit: Number(selectedRule.section80CLimit),
      npsAdditionalLimit: Number(selectedRule.npsAdditionalLimit),
      slabs: formattedSlabs,
      surchargeRules: formattedSurcharge
    };

    adminApi.updateTaxRule(selectedRule.id, payload)
      .then(() => {
        setSuccessMsg('Tax rules successfully updated in system.');
        fetchRules();
        setTimeout(() => setSuccessMsg(''), 5000);
      })
      .catch((err) => {
        setErrorMsg(err.response?.data?.message || 'Failed to update tax rules.');
      });
  };

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight gradient-text">Tax Rules & Slabs</h1>
        <p className="text-muted-foreground">Adjust tax slabs, deduction limits, surcharges, and cess for various assessment years.</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
        </div>
      ) : rules.length === 0 ? (
        <div className="text-center text-muted-foreground">No tax rules found in the database.</div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8 items-start">
          {/* Menu Selector (Left 1 col) */}
          <div className="xl:col-span-1 space-y-3">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-2">Select Slabs</h3>
            <div className="flex flex-col gap-1.5">
              {rules.map((rule) => (
                <button
                  key={rule.id}
                  onClick={() => setSelectedRule(rule)}
                  className={`w-full text-left px-4 py-3 rounded-lg text-sm font-semibold transition-all border ${selectedRule?.id === rule.id ? 'bg-amber-500/10 text-amber-300 border-amber-500/30 shadow-lg shadow-amber-500/5' : 'bg-white/5 text-muted-foreground hover:text-foreground border-transparent hover:bg-white/10'}`}
                >
                  {rule.assessmentYear.replace('_', ' ')} — {rule.regime} Regime
                </button>
              ))}
            </div>
          </div>

          {/* Slabs Form (Right 3 cols) */}
          {selectedRule && (
            <form onSubmit={handleSave} className="xl:col-span-3 glass p-6 rounded-xl border border-white/5 space-y-6">
              <div className="flex justify-between items-center border-b border-white/10 pb-4">
                <div>
                  <h2 className="text-xl font-bold">{selectedRule.assessmentYear.replace('_', ' ')} — {selectedRule.regime} Regime</h2>
                  <p className="text-xs text-muted-foreground">Manage active tax calculation rates, limits and slabs.</p>
                </div>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-lg text-sm transition-colors"
                >
                  <Save className="w-4 h-4" /> Save Slabs
                </button>
              </div>

              {successMsg && (
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg text-sm flex gap-2">
                  <Check className="w-5 h-5 flex-shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              {errorMsg && (
                <div className="p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-sm flex gap-2">
                  <ShieldAlert className="w-5 h-5 flex-shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Standard Limits */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Standard Deduction</label>
                  <input
                    type="number"
                    value={selectedRule.standardDeduction}
                    onChange={(e) => handleUpdateField('standardDeduction', Number(e.target.value))}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-amber-500/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">80C Max Limit</label>
                  <input
                    type="number"
                    value={selectedRule.section80CLimit}
                    onChange={(e) => handleUpdateField('section80CLimit', Number(e.target.value))}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-amber-500/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">NPS 80CCD(1B) Extra</label>
                  <input
                    type="number"
                    value={selectedRule.npsAdditionalLimit}
                    onChange={(e) => handleUpdateField('npsAdditionalLimit', Number(e.target.value))}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-amber-500/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Health Cess (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={selectedRule.cessRate}
                    onChange={(e) => handleUpdateField('cessRate', Number(e.target.value))}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-amber-500/50"
                  />
                </div>
              </div>

              {/* 80D Limits breakdown */}
              {selectedRule.regime === 'OLD' && (
                <div className="p-4 bg-white/5 rounded-lg border border-white/5 space-y-4">
                  <h3 className="text-sm font-semibold text-amber-400 flex items-center gap-1.5">
                    <Settings className="w-4 h-4" /> Section 80D (Health Insurance Limit Details)
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1">Self / Family</label>
                      <input
                        type="number"
                        value={selectedRule.section80DLimit.self}
                        onChange={(e) => handleUpdate80DField('self', Number(e.target.value))}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1">Self (Senior Citizen)</label>
                      <input
                        type="number"
                        value={selectedRule.section80DLimit.senior}
                        onChange={(e) => handleUpdate80DField('senior', Number(e.target.value))}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1">Parents</label>
                      <input
                        type="number"
                        value={selectedRule.section80DLimit.parents}
                        onChange={(e) => handleUpdate80DField('parents', Number(e.target.value))}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1">Parents (Senior)</label>
                      <input
                        type="number"
                        value={selectedRule.section80DLimit.seniorParents}
                        onChange={(e) => handleUpdate80DField('seniorParents', Number(e.target.value))}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Slabs mapping */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-indigo-400 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" /> Income Tax Slabs & Rates
                </h3>

                <div className="space-y-2">
                  {selectedRule.slabs.map((slab, idx) => (
                    <div key={idx} className="flex gap-4 items-center bg-white/5 p-3 rounded-lg border border-white/5">
                      <span className="text-xs text-muted-foreground w-12">Slab {idx + 1}</span>
                      <div className="flex-1 grid grid-cols-3 gap-4">
                        <div>
                          <label className="block text-[10px] text-muted-foreground mb-1">Min Income (₹)</label>
                          <input
                            type="number"
                            value={slab.min}
                            onChange={(e) => handleUpdateSlab(idx, 'min', e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded px-2.5 py-1 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-muted-foreground mb-1">Max Income (₹)</label>
                          <input
                            type="text"
                            value={slab.max === null || slab.max === Infinity ? 'Infinity' : slab.max}
                            onChange={(e) => handleUpdateSlab(idx, 'max', e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded px-2.5 py-1 text-xs text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-muted-foreground mb-1">Tax Rate (%)</label>
                          <input
                            type="number"
                            value={slab.rate}
                            onChange={(e) => handleUpdateSlab(idx, 'rate', e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded px-2.5 py-1 text-xs text-white font-semibold text-amber-400"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
