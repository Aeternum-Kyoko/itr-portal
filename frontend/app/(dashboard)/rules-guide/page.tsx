'use client';

import { useEffect, useState, useMemo } from 'react';
import api from '@/lib/api';

import {
  BookOpen, Search, ChevronRight, FileText, Calculator,
  TrendingUp, AlertTriangle, Building2, Percent, ScrollText, Scale,
} from 'lucide-react';

interface RuleSection {
  id: string;
  act: string;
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

const categoryIcons: Record<string, typeof BookOpen> = {
  'Tax Slabs': Percent,
  'Deductions': TrendingUp,
  'Capital Gains': TrendingUp,
  'Presumptive': Calculator,
  'Interest & Penalties': AlertTriangle,
  'Compliance': FileText,
  'GST Registration': Building2,
  'GST Rates': Percent,
  'GST ITC': Scale,
  'GST Compliance': FileText,
  'GST': ScrollText,
  'ITR Forms': FileText,
  'Losses': TrendingUp,
};

export default function RulesGuidePage() {
  const [rules, setRules] = useState<RuleSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeAct, setActiveAct] = useState<'ALL' | 'INCOME_TAX' | 'GST'>('ALL');
  const [selectedRule, setSelectedRule] = useState<RuleSection | null>(null);

  useEffect(() => {
    api.get('/tax/guide/rules').then(res => {
      setRules(res.data.data || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const cats = new Set(rules.map(r => r.category));
    return ['All', ...Array.from(cats)];
  }, [rules]);

  const filteredRules = useMemo(() => {
    return rules.filter(r => {
      if (activeAct !== 'ALL' && r.act !== activeAct) return false;
      if (activeCategory !== 'All' && r.category !== activeCategory) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return r.title.toLowerCase().includes(q) ||
               r.section.toLowerCase().includes(q) ||
               r.description.toLowerCase().includes(q);
      }
      return true;
    });
  }, [rules, activeCategory, activeAct, searchQuery]);

  if (loading) return (
    <div className="p-8 flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="p-6 lg:p-10 animate-fade-in max-w-7xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
          <ScrollText className="w-8 h-8 text-indigo-400" />
          Official Tax Rules Guide
        </h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Complete reference of Indian Income Tax and GST rules with official section references
        </p>
      </div>

      {/* Search & Filters */}
      <div className="glass-card rounded-2xl p-5 border border-white/15 shadow-xl mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search sections, rules, keywords..."
              className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
          <div className="flex gap-2">
            {(['ALL', 'INCOME_TAX', 'GST'] as const).map(act => (
              <button
                key={act}
                onClick={() => setActiveAct(act)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                  activeAct === act
                    ? 'bg-indigo-600 text-white'
                    : 'glass border border-white/10 text-muted-foreground hover:text-foreground'
                }`}
              >
                {act === 'ALL' ? 'All Acts' : act === 'INCOME_TAX' ? 'Income Tax' : 'GST'}
              </button>
            ))}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2 mt-4">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeCategory === cat
                  ? 'bg-purple-600 text-white'
                  : 'glass border border-white/10 text-muted-foreground hover:text-foreground'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Rules List */}
        <div className="lg:col-span-1 space-y-2 max-h-[calc(100vh-300px)] overflow-y-auto pr-2">
          {filteredRules.length === 0 ? (
            <div className="glass rounded-2xl p-8 border border-white/10 text-center">
              <p className="text-sm text-muted-foreground">No rules found matching your search</p>
            </div>
          ) : (
            filteredRules.map(rule => {
              const Icon = categoryIcons[rule.category] || BookOpen;
              return (
                <button
                  key={rule.id}
                  onClick={() => setSelectedRule(rule)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all ${
                    selectedRule?.id === rule.id
                      ? 'bg-indigo-600/20 border-indigo-500/50'
                      : 'border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center flex-shrink-0">
                      <Icon className="w-4 h-4 text-indigo-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold truncate">{rule.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{rule.section}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                          rule.act === 'INCOME_TAX' ? 'bg-indigo-500/20 text-indigo-300' : 'bg-cyan-500/20 text-cyan-300'
                        }`}>
                          {rule.act === 'INCOME_TAX' ? 'IT' : 'GST'}
                        </span>
                        <span className="text-[10px] text-muted-foreground">{rule.category}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-1" />
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Rule Detail */}
        <div className="lg:col-span-2">
          {selectedRule ? (
            <div className="glass-card rounded-3xl p-8 border border-white/15 shadow-xl space-y-6">
              {/* Title */}
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className={`text-xs px-2 py-1 rounded-lg font-bold ${
                    selectedRule.act === 'INCOME_TAX' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                  }`}>
                    {selectedRule.act === 'INCOME_TAX' ? 'Income Tax Act' : 'GST Act'}
                  </span>
                  <span className="text-xs text-muted-foreground">{selectedRule.category}</span>
                </div>
                <h2 className="text-2xl font-bold mb-1">{selectedRule.title}</h2>
                <p className="text-sm font-mono text-indigo-400">{selectedRule.section}</p>
              </div>

              {/* Description */}
              <div>
                <p className="text-sm text-foreground leading-relaxed">{selectedRule.description}</p>
              </div>

              {/* Eligibility */}
              {selectedRule.eligibility && (
                <div className="glass rounded-2xl p-4 border border-white/10">
                  <h4 className="text-xs font-bold text-muted-foreground mb-2">ELIGIBILITY</h4>
                  <p className="text-sm">{selectedRule.eligibility}</p>
                </div>
              )}

              {/* Rates */}
              {selectedRule.rates && selectedRule.rates.length > 0 && (
                <div className="glass rounded-2xl p-5 border border-white/10">
                  <h4 className="text-xs font-bold text-muted-foreground mb-3 flex items-center gap-2">
                    <Percent className="w-3.5 h-3.5" /> RATES
                  </h4>
                  <div className="space-y-2">
                    {selectedRule.rates.map((rate, i) => (
                      <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                        <span className="text-sm text-muted-foreground">{rate.label}</span>
                        <span className="text-sm font-bold font-mono text-indigo-300">{rate.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Limits */}
              {selectedRule.limits && selectedRule.limits.length > 0 && (
                <div className="glass rounded-2xl p-5 border border-white/10">
                  <h4 className="text-xs font-bold text-muted-foreground mb-3">LIMITS & THRESHOLDS</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {selectedRule.limits.map((limit, i) => (
                      <div key={i} className="glass rounded-xl p-3 border border-white/10">
                        <div className="text-xs text-muted-foreground">{limit.label}</div>
                        <div className="text-sm font-bold font-mono text-amber-300 mt-1">{limit.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Conditions */}
              {selectedRule.conditions && selectedRule.conditions.length > 0 && (
                <div className="glass rounded-2xl p-5 border border-white/10">
                  <h4 className="text-xs font-bold text-muted-foreground mb-3">CONDITIONS & APPLICABILITY</h4>
                  <div className="space-y-2">
                    {selectedRule.conditions.map((cond, i) => (
                      <div key={i} className="flex items-start gap-2.5">
                        <div className="w-5 h-5 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="text-[10px] font-bold text-indigo-400">{i + 1}</span>
                        </div>
                        <span className="text-sm text-foreground leading-relaxed">{cond}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Official Reference */}
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-secondary border border-indigo-500/20">
                <FileText className="w-5 h-5 text-indigo-400 flex-shrink-0" />
                <div>
                  <div className="text-xs text-muted-foreground">Official Reference</div>
                  <div className="text-sm font-bold text-indigo-300">{selectedRule.officialRef}</div>
                </div>
                {selectedRule.effectiveFrom && (
                  <div className="ml-auto text-right">
                    <div className="text-xs text-muted-foreground">Effective From</div>
                    <div className="text-sm font-bold text-foreground">{selectedRule.effectiveFrom}</div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="glass-card rounded-3xl p-12 border border-white/15 shadow-xl text-center">
              <BookOpen className="w-16 h-16 mx-auto mb-4 text-indigo-400 opacity-50" />
              <h3 className="text-lg font-semibold mb-2">Select a Rule to View Details</h3>
              <p className="text-sm text-muted-foreground">
                Browse {rules.length} official Indian tax rules covering Income Tax, GST, deductions, capital gains, and more
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
