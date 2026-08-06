'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight, BookOpen, Trophy, BarChart3, Shield, Star,
  TrendingUp, Award, Zap, Calculator, ChevronRight, Check
} from 'lucide-react';
import { WebsiteFlowTour } from '@/components/WebsiteFlowTour';

export default function LandingPage() {
  const [showTour, setShowTour] = useState(false);

  // Interactive Tax Calculator Preview State
  const [calcSalary, setCalcSalary] = useState(1200000);
  const [calcDeduction80C, setCalcDeduction80C] = useState(150000);
  const [calcDeduction80D, setCalcDeduction80D] = useState(25000);
  const [calcHra, setCalcHra] = useState(100000);

  // Simple live comparison calculation
  const totalDeductions = Math.min(calcDeduction80C, 150000) + Math.min(calcDeduction80D, 75000) + calcHra + 50000; // Std deduction 50k
  const taxableOld = Math.max(0, calcSalary - totalDeductions);
  const taxableNew = Math.max(0, calcSalary - 75000); // Standard deduction 75k in new regime AY 2025-26

  // Simplified tax slab calculations
  const calculateOldTax = (income: number) => {
    if (income <= 250000) return 0;
    let tax = 0;
    if (income > 250000) tax += Math.min(income - 250000, 250000) * 0.05;
    if (income > 500000) tax += Math.min(income - 500000, 500000) * 0.20;
    if (income > 1000000) tax += (income - 1000000) * 0.30;
    return tax <= 12500 ? 0 : tax * 1.04; // 4% cess & 87A rebate
  };

  const calculateNewTax = (income: number) => {
    if (income <= 300000) return 0;
    let tax = 0;
    if (income > 300000) tax += Math.min(income - 300000, 400000) * 0.05;
    if (income > 700000) tax += Math.min(income - 700000, 300000) * 0.10;
    if (income > 1000000) tax += Math.min(income - 1000000, 200000) * 0.15;
    if (income > 1200000) tax += Math.min(income - 1200000, 300000) * 0.20;
    if (income > 1500000) tax += (income - 1500000) * 0.30;
    return tax <= 25000 ? 0 : tax * 1.04; // 87A rebate up to 7L
  };

  const taxOld = Math.round(calculateOldTax(taxableOld));
  const taxNew = Math.round(calculateNewTax(taxableNew));
  const savings = Math.abs(taxOld - taxNew);
  const bestRegime = taxNew <= taxOld ? 'New Regime' : 'Old Regime';

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden relative">
      <WebsiteFlowTour autoOpen={showTour} key={showTour ? 'open' : 'closed'} />

      {/* Navigation Bar */}
      <nav className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-6xl glass-card rounded-2xl px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-secondary border border-border flex items-center justify-center text-foreground font-semibold text-base">
              ₹
            </div>
            <div>
              <span className="font-semibold text-lg text-foreground tracking-tight">CAOS</span>
              <span className="hidden sm:inline-block text-[10px] ml-2 px-2 py-0.5 rounded-full bg-primary/15 text-primary font-medium">
                AY 2025-26 Ready
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-8 text-[13px] font-medium">
            <Link href="#features" className="text-muted-foreground hover:text-foreground transition-colors">Features</Link>
            <Link href="#calculator" className="text-muted-foreground hover:text-foreground transition-colors">Live Optimizer</Link>
            <Link href="#how-it-works" className="text-muted-foreground hover:text-foreground transition-colors">How It Works</Link>
            <Link href="#modules" className="text-muted-foreground hover:text-foreground transition-colors">Modules</Link>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/auth/login" className="hidden sm:inline-flex px-4 py-2 text-[13px] border border-border rounded-full hover:border-primary/40 transition-colors">
              Login
            </Link>
            <Link href="/auth/register" className="px-5 py-2 text-[13px] bg-primary text-primary-foreground rounded-full hover:bg-primary/90 transition-colors font-medium">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-40 pb-24 px-4 relative z-10">
        <div className="container max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-primary text-[12px] font-medium mb-8 page-fade">
            <Star className="w-3.5 h-3.5 fill-primary text-primary" />
            <span>CA Articleship Operating Simulator — Gamified Tax & GST Practice</span>
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl font-semibold tracking-tight mb-8 leading-[1.1] page-fade text-foreground">
            Master Indian <br />
            <span className="text-primary">Income Tax Filing</span>
          </h1>

          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-12 leading-relaxed page-fade font-normal">
            Simulate real-world Indian tax scenarios, evaluate deductions under 80C, 80D, 80CCD, compare Old vs New tax regimes side-by-side, and download instant feedback PDF reports.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 page-fade">
            <button
              onClick={() => setShowTour(true)}
              className="px-8 py-4 text-[15px] flex items-center gap-3 w-full sm:w-auto justify-center border border-border rounded-full hover:border-primary/40 transition-colors font-medium"
            >
              <Zap className="w-4 h-4" />
              <span>Start Interactive Website Tour</span>
            </button>

            <Link
              href="/auth/register"
              className="px-8 py-4 text-[15px] flex items-center gap-2 w-full sm:w-auto justify-center bg-primary text-primary-foreground rounded-full hover:bg-primary/90 transition-colors font-medium"
            >
              <span>Start Practicing Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-3 gap-4 sm:gap-6 mt-20 max-w-3xl mx-auto">
            {[
              { value: '3+', label: 'Practice Cases', sub: 'Beginner to Advanced' },
              { value: '8+', label: 'Learning Articles', sub: 'Tax Act Breakdown' },
              { value: '10+', label: 'Badges & XP', sub: 'Gamified Rewards' },
            ].map((stat, i) => (
              <div key={i} className="glass-card rounded-2xl p-5 text-center">
                <div className="text-3xl font-semibold tabular-nums text-foreground">{stat.value}</div>
                <div className="text-[13px] font-medium text-foreground mt-1">{stat.label}</div>
                <div className="text-[11px] text-muted-foreground">{stat.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Live Tax Calculator & Optimizer Widget */}
      <section id="calculator" className="py-16 px-4 relative z-10">
        <div className="container max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-card text-muted-foreground text-[12px] font-medium mb-3">
              <Calculator className="w-3.5 h-3.5" /> Interactive Widget
            </div>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-foreground mb-3">Live Tax Regime Optimizer</h2>
            <p className="text-muted-foreground text-[14px] max-w-xl mx-auto">Adjust income & deduction sliders below to see instant Old vs New Tax Regime calculations.</p>
          </div>

          <div className="glass-card rounded-3xl p-6 sm:p-10 grid md:grid-cols-2 gap-8">
            {/* Input Sliders */}
            <div className="space-y-6">
              <h3 className="font-medium text-[16px] text-foreground flex items-center gap-2">
                <Calculator className="w-4 h-4 text-muted-foreground" /> Income & Deductions Profile
              </h3>

              <div className="space-y-2">
                <div className="flex justify-between text-[12px] font-medium">
                  <span className="text-muted-foreground">Annual Gross Salary:</span>
                  <span className="text-foreground font-mono tabular-nums">₹{calcSalary.toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min={500000}
                  max={3000000}
                  step={50000}
                  value={calcSalary}
                  onChange={(e) => setCalcSalary(Number(e.target.value))}
                  className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[12px] font-medium">
                  <span className="text-muted-foreground">Section 80C Deductions (EPF, PPF, ELSS):</span>
                  <span className="text-foreground font-mono tabular-nums">₹{calcDeduction80C.toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={150000}
                  step={10000}
                  value={calcDeduction80C}
                  onChange={(e) => setCalcDeduction80C(Number(e.target.value))}
                  className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[12px] font-medium">
                  <span className="text-muted-foreground">Section 80D (Health Insurance):</span>
                  <span className="text-foreground font-mono tabular-nums">₹{calcDeduction80D.toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={75000}
                  step={5000}
                  value={calcDeduction80D}
                  onChange={(e) => setCalcDeduction80D(Number(e.target.value))}
                  className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[12px] font-medium">
                  <span className="text-muted-foreground">House Rent Allowance Exemption (HRA):</span>
                  <span className="text-foreground font-mono tabular-nums">₹{calcHra.toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={300000}
                  step={10000}
                  value={calcHra}
                  onChange={(e) => setCalcHra(Number(e.target.value))}
                  className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                />
              </div>
            </div>

            {/* Results Cards */}
            <div className="flex flex-col justify-between space-y-4">
              <div className="p-4 rounded-2xl glass-card space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Regime Comparison</span>
                  <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-primary/15 text-primary">
                    Recommended: {bestRegime}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className={`p-4 rounded-xl border transition-colors ${bestRegime === 'Old Regime' ? 'border-primary/40 bg-primary/5' : 'border-border bg-secondary/50'}`}>
                    <div className="text-[11px] font-medium text-muted-foreground mb-1">Old Regime Tax</div>
                    <div className="text-2xl font-semibold text-foreground font-mono tabular-nums">₹{taxOld.toLocaleString('en-IN')}</div>
                    <div className="text-[10px] text-muted-foreground mt-1">Taxable: ₹{taxableOld.toLocaleString('en-IN')}</div>
                  </div>

                  <div className={`p-4 rounded-xl border transition-colors ${bestRegime === 'New Regime' ? 'border-primary/40 bg-primary/5' : 'border-border bg-secondary/50'}`}>
                    <div className="text-[11px] font-medium text-muted-foreground mb-1">New Regime Tax</div>
                    <div className="text-2xl font-semibold text-foreground font-mono tabular-nums">₹{taxNew.toLocaleString('en-IN')}</div>
                    <div className="text-[10px] text-muted-foreground mt-1">Taxable: ₹{taxableNew.toLocaleString('en-IN')}</div>
                    <div className="text-[9px] text-muted-foreground mt-1">Std. deduction ₹75,000 only</div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 text-center">
                  <div className="text-[11px] font-medium text-primary">Potential Tax Savings</div>
                  <div className="text-xl font-semibold text-primary font-mono tabular-nums">₹{savings.toLocaleString('en-IN')}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">by choosing {bestRegime}</div>
                </div>
              </div>

              <Link href="/auth/register" className="w-full py-3 text-[14px] text-center flex items-center justify-center gap-2 bg-primary text-primary-foreground rounded-full hover:bg-primary/90 transition-colors font-medium">
                <span>Practice Full Scenarios on Portal</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 px-4 relative z-10">
        <div className="container max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-foreground mb-4">Everything You Need to Master ITR</h2>
            <p className="text-muted-foreground text-[15px] max-w-xl mx-auto">A complete learning ecosystem designed for Indian income tax students & professionals.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: <BookOpen className="w-5 h-5" />, title: 'Filing Simulator', desc: 'Practice with realistic Indian income tax scenarios including Salary, HRA, Capital Gains, and House Property.' },
              { icon: <BarChart3 className="w-5 h-5" />, title: 'Accuracy Assessment', desc: 'Weighted scoring on income classification (30%), deductions (30%), tax calculation (20%), and optimization (10%).' },
              { icon: <TrendingUp className="w-5 h-5" />, title: 'Regime Optimizer', desc: 'Side-by-side comparison of Old vs New tax regime to find the optimal filing strategy for your income profile.' },
              { icon: <Shield className="w-5 h-5" />, title: 'Deduction Classifier', desc: 'Learn to correctly classify deductions under 80C, 80D, 80CCD(1B), Section 24(b), and more.' },
              { icon: <Trophy className="w-5 h-5" />, title: 'Gamification', desc: 'Earn XP, unlock badges, maintain streaks, and compete on the leaderboard. Tax learning made engaging.' },
              { icon: <Award className="w-5 h-5" />, title: 'Smart Recommendations', desc: 'Get personalized tax-saving recommendations based on your income profile with potential savings calculated.' },
            ].map((f, i) => (
              <div key={i} className="glass-card rounded-3xl p-7">
                <div className="w-12 h-12 rounded-xl bg-secondary border border-border flex items-center justify-center text-muted-foreground mb-5">
                  {f.icon}
                </div>
                <h3 className="text-[18px] font-semibold text-foreground mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-[13px] leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Steps */}
      <section id="how-it-works" className="py-20 px-4 relative z-10 border-y border-border">
        <div className="container max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-foreground mb-3">How It Works</h2>
            <p className="text-muted-foreground text-[14px]">Four simple steps to master Indian income tax filing</p>
          </div>

          <div className="grid md:grid-cols-4 gap-8 relative">
            {[
              { step: '01', title: 'Select a Case', desc: 'Choose from Salaried, House Property, or Capital Gains practice scenarios.' },
              { step: '02', title: 'File Return', desc: 'Enter income details, classify deductions (80C, 80D), and compute tax.' },
              { step: '03', title: 'Get Scored', desc: 'Receive instant accuracy analysis and detailed PDF report.' },
              { step: '04', title: 'Earn & Level Up', desc: 'Unlock XP, level up, collect badges, and climb the leaderboard.' },
            ].map((s, i) => (
              <div key={i} className="text-center relative">
                <div className="w-14 h-14 rounded-2xl bg-secondary border border-border flex items-center justify-center text-foreground font-semibold text-[18px] tabular-nums mx-auto mb-5">
                  {s.step}
                </div>
                <h3 className="font-medium text-[16px] text-foreground mb-2">{s.title}</h3>
                <p className="text-[13px] text-muted-foreground leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Knowledge Coverage */}
      <section id="modules" className="py-20 px-4 relative z-10">
        <div className="container max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-foreground mb-3">Complete Tax Act Coverage</h2>
            <p className="text-muted-foreground text-[14px]">Covers all essential sections of the Indian Income Tax Act</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              'Salary Income', 'HRA Exemption', 'House Property (24b)', 'Capital Gains (STCG/LTCG)',
              'Section 80C (1.5L)', 'Section 80D (Health)', 'NPS 80CCD(1B)', 'Standard Deduction',
              'Old vs New Regime', 'Surcharge & Cess', 'Tax Rebate Sec 87A', 'Form 16 Simulation',
            ].map((m, i) => (
              <div key={i} className="glass-card rounded-2xl p-4 flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-primary/15 text-primary flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" />
                </div>
                <span className="text-[12px] font-medium text-foreground">{m}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Card */}
      <section className="py-20 px-4 relative z-10">
        <div className="container max-w-5xl mx-auto">
          <div className="glass-card rounded-3xl p-12 text-center">
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-foreground mb-4">Ready to Become a Tax Expert?</h2>
            <p className="text-muted-foreground text-[15px] mb-8 max-w-xl mx-auto">Join students and professionals practicing Indian Income Tax filing today.</p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => setShowTour(true)}
                className="px-8 py-4 text-[15px] flex items-center gap-2 border border-border rounded-full hover:border-primary/40 transition-colors font-medium"
              >
                <Zap className="w-4 h-4" />
                <span>Launch Tour Flow</span>
              </button>

              <Link href="/auth/register" className="px-8 py-4 text-[15px] flex items-center gap-2 bg-primary text-primary-foreground rounded-full hover:bg-primary/90 transition-colors font-medium">
                <span>Start Free Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-10 px-4 relative z-10">
        <div className="container max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between text-[13px] text-muted-foreground gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-secondary border border-border flex items-center justify-center text-foreground text-[13px] font-semibold">₹</div>
            <span className="font-medium text-foreground">CAOS</span>
          </div>
          <p className="text-[12px]">© {new Date().getFullYear()} CAOS — CA Articleship Operating Simulator. Built for Indian Tax Learning & Assessment.</p>
        </div>
      </footer>
    </div>
  );
}
