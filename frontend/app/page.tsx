'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight, BookOpen, Trophy, BarChart3, Shield, Star, CheckCircle,
  TrendingUp, Users, Award, Sparkles, Zap, Calculator, HelpCircle, ChevronRight, Check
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
      {/* Background Lighting Orbs */}
      <div className="glow-orb w-[600px] h-[600px] bg-indigo-600 top-[-100px] left-[-100px]" />
      <div className="glow-orb w-[500px] h-[500px] bg-purple-600 top-[20%] right-[-100px]" />
      <div className="glow-orb w-[550px] h-[550px] bg-cyan-600 bottom-[10%] left-[20%]" />

      <WebsiteFlowTour autoOpen={showTour} key={showTour ? 'open' : 'closed'} />

      {/* Floating Glass Navigation Bar */}
      <nav className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-6xl glass-panel rounded-2xl border border-white/20 px-6 py-3 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-indigo-500/30">
              ₹
            </div>
            <div>
              <span className="font-extrabold text-xl gradient-text tracking-tight">ITR Portal</span>
              <span className="hidden sm:inline-block text-[10px] ml-2 px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-semibold">
                AY 2025-26 Ready
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium">
            <Link href="#features" className="text-muted-foreground hover:text-foreground transition-colors hover:scale-105">Features</Link>
            <Link href="#calculator" className="text-muted-foreground hover:text-foreground transition-colors hover:scale-105">Live Optimizer</Link>
            <Link href="#how-it-works" className="text-muted-foreground hover:text-foreground transition-colors hover:scale-105">How It Works</Link>
            <Link href="#modules" className="text-muted-foreground hover:text-foreground transition-colors hover:scale-105">Modules</Link>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowTour(true)}
              className="btn-real-amber px-4 py-2 text-xs flex items-center gap-1.5"
            >
              <Zap className="w-4 h-4 fill-white" />
              <span>Website Flow</span>
            </button>
            <Link href="/auth/login" className="hidden sm:inline-flex btn-real-secondary px-4 py-2 text-xs">
              Login
            </Link>
            <Link href="/auth/register" className="btn-real-primary px-5 py-2 text-xs">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-40 pb-24 px-4 relative z-10">
        <div className="container max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-indigo-500/40 text-indigo-300 text-xs font-bold mb-8 shadow-xl animate-fade-in">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span>India's Premier Gamified Tax Filing & Learning Portal</span>
          </div>

          <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight mb-8 leading-[1.1] animate-fade-in">
            Master Indian <br />
            <span className="gradient-text">Income Tax Filing</span>
          </h1>

          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-12 leading-relaxed animate-fade-in font-normal">
            Simulate real-world Indian tax scenarios, evaluate deductions under 80C, 80D, 80CCD, compare Old vs New tax regimes side-by-side, and download instant feedback PDF reports.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-5 animate-fade-in">
            <button
              onClick={() => setShowTour(true)}
              className="btn-real-amber px-8 py-4 text-base flex items-center gap-3 w-full sm:w-auto justify-center"
            >
              <Zap className="w-5 h-5 fill-white" />
              <span>Start Interactive Website Tour</span>
            </button>

            <Link
              href="/auth/register"
              className="btn-real-primary px-8 py-4 text-base flex items-center gap-2 w-full sm:w-auto justify-center"
            >
              <span>Start Practicing Free</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-3 gap-4 sm:gap-6 mt-20 max-w-3xl mx-auto">
            {[
              { icon: <Users className="w-6 h-6 text-indigo-400" />, value: '3+', label: 'Practice Cases', sub: 'Beginner to Advanced' },
              { icon: <BookOpen className="w-6 h-6 text-purple-400" />, value: '8+', label: 'Learning Articles', sub: 'Tax Act Breakdown' },
              { icon: <Trophy className="w-6 h-6 text-amber-400" />, value: '10+', label: 'Badges & XP', sub: 'Gamified Rewards' },
            ].map((stat, i) => (
              <div key={i} className="glass-card rounded-2xl p-5 text-center glass-hover border border-white/15">
                <div className="flex justify-center mb-2">{stat.icon}</div>
                <div className="text-3xl font-black gradient-text">{stat.value}</div>
                <div className="text-xs font-bold text-foreground mt-1">{stat.label}</div>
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
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass border border-purple-500/30 text-purple-300 text-xs font-bold mb-3">
              <Calculator className="w-3.5 h-3.5" /> Interactive Widget
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold mb-3">Live Tax Regime Optimizer</h2>
            <p className="text-muted-foreground text-sm max-w-xl mx-auto">Adjust income & deduction sliders below to see instant Old vs New Tax Regime calculations.</p>
          </div>

          <div className="glass-panel rounded-3xl p-6 sm:p-10 border border-white/20 shadow-2xl grid md:grid-cols-2 gap-8">
            {/* Input Sliders */}
            <div className="space-y-6">
              <h3 className="font-bold text-lg text-foreground flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-400" /> Income & Deductions Profile
              </h3>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-muted-foreground">Annual Gross Salary:</span>
                  <span className="text-indigo-300 font-mono">₹{calcSalary.toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min={500000}
                  max={3000000}
                  step={50000}
                  value={calcSalary}
                  onChange={(e) => setCalcSalary(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-muted-foreground">Section 80C Deductions (EPF, PPF, ELSS):</span>
                  <span className="text-purple-300 font-mono">₹{calcDeduction80C.toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={150000}
                  step={10000}
                  value={calcDeduction80C}
                  onChange={(e) => setCalcDeduction80C(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-muted-foreground">Section 80D (Health Insurance):</span>
                  <span className="text-cyan-300 font-mono">₹{calcDeduction80D.toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={75000}
                  step={5000}
                  value={calcDeduction80D}
                  onChange={(e) => setCalcDeduction80D(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-muted-foreground">House Rent Allowance Exemption (HRA):</span>
                  <span className="text-emerald-300 font-mono">₹{calcHra.toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={300000}
                  step={10000}
                  value={calcHra}
                  onChange={(e) => setCalcHra(Number(e.target.value))}
                  className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>
            </div>

            {/* Results Cards */}
            <div className="flex flex-col justify-between space-y-4">
              <div className="p-4 rounded-2xl glass border border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-muted-foreground">REGIME COMPARISON</span>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Recommended: {bestRegime}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className={`p-4 rounded-xl border transition-all ${bestRegime === 'Old Regime' ? 'glass-glow-indigo bg-indigo-950/40' : 'glass border-white/10'}`}>
                    <div className="text-xs font-bold text-muted-foreground mb-1">Old Regime Tax</div>
                    <div className="text-2xl font-black text-indigo-300 font-mono">₹{taxOld.toLocaleString('en-IN')}</div>
                    <div className="text-[10px] text-muted-foreground mt-1">Taxable: ₹{taxableOld.toLocaleString('en-IN')}</div>
                  </div>

                  <div className={`p-4 rounded-xl border transition-all ${bestRegime === 'New Regime' ? 'glass-glow-purple bg-purple-950/40' : 'glass border-white/10'}`}>
                    <div className="text-xs font-bold text-muted-foreground mb-1">New Regime Tax</div>
                    <div className="text-2xl font-black text-purple-300 font-mono">₹{taxNew.toLocaleString('en-IN')}</div>
                    <div className="text-[10px] text-muted-foreground mt-1">Taxable: ₹{taxableNew.toLocaleString('en-IN')}</div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/30 text-center">
                  <div className="text-xs font-bold text-emerald-400">Potential Tax Savings</div>
                  <div className="text-xl font-extrabold text-emerald-300 font-mono">₹{savings.toLocaleString('en-IN')}</div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">by choosing {bestRegime}</div>
                </div>
              </div>

              <Link href="/auth/register" className="btn-real-primary w-full py-3 text-sm text-center flex items-center justify-center gap-2">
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
            <h2 className="text-3xl sm:text-5xl font-extrabold mb-4">Everything You Need to Master ITR</h2>
            <p className="text-muted-foreground text-base max-w-xl mx-auto">A complete learning ecosystem designed for Indian income tax students & professionals.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: <BookOpen className="w-6 h-6" />, title: 'Filing Simulator', desc: 'Practice with realistic Indian income tax scenarios including Salary, HRA, Capital Gains, and House Property.', color: 'from-indigo-600 to-blue-600' },
              { icon: <BarChart3 className="w-6 h-6" />, title: 'Accuracy Assessment', desc: 'Weighted scoring on income classification (30%), deductions (30%), tax calculation (20%), and optimization (10%).', color: 'from-purple-600 to-pink-600' },
              { icon: <TrendingUp className="w-6 h-6" />, title: 'Regime Optimizer', desc: 'Side-by-side comparison of Old vs New tax regime to find the optimal filing strategy for your income profile.', color: 'from-cyan-600 to-teal-600' },
              { icon: <Shield className="w-6 h-6" />, title: 'Deduction Classifier', desc: 'Learn to correctly classify deductions under 80C, 80D, 80CCD(1B), Section 24(b), and more.', color: 'from-amber-600 to-orange-600' },
              { icon: <Trophy className="w-6 h-6" />, title: 'Gamification', desc: 'Earn XP, unlock badges, maintain streaks, and compete on the leaderboard. Tax learning made engaging!', color: 'from-green-600 to-emerald-600' },
              { icon: <Award className="w-6 h-6" />, title: 'Smart Recommendations', desc: 'Get personalized tax-saving recommendations based on your income profile with potential savings calculated.', color: 'from-rose-600 to-red-600' },
            ].map((f, i) => (
              <div key={i} className="glass-card rounded-3xl p-7 glass-hover border border-white/15">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center text-white mb-5 shadow-lg`}>
                  {f.icon}
                </div>
                <h3 className="text-xl font-bold mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Steps */}
      <section id="how-it-works" className="py-20 px-4 relative z-10 bg-card/40 backdrop-blur-md border-y border-white/10">
        <div className="container max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold mb-3">How It Works</h2>
            <p className="text-muted-foreground text-sm">Four simple steps to master Indian income tax filing</p>
          </div>

          <div className="grid md:grid-cols-4 gap-8 relative">
            {[
              { step: '01', title: 'Select a Case', desc: 'Choose from Salaried, House Property, or Capital Gains practice scenarios.' },
              { step: '02', title: 'File Return', desc: 'Enter income details, classify deductions (80C, 80D), and compute tax.' },
              { step: '03', title: 'Get Scored', desc: 'Receive instant accuracy analysis and detailed PDF report.' },
              { step: '04', title: 'Earn & Level Up', desc: 'Unlock XP, level up, collect badges, and climb the leaderboard.' },
            ].map((s, i) => (
              <div key={i} className="text-center relative">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-600 flex items-center justify-center text-white font-black text-xl mx-auto mb-5 shadow-xl shadow-indigo-500/25">
                  {s.step}
                </div>
                <h3 className="font-bold text-lg mb-2">{s.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Knowledge Coverage */}
      <section id="modules" className="py-20 px-4 relative z-10">
        <div className="container max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold mb-3">Complete Tax Act Coverage</h2>
            <p className="text-muted-foreground text-sm">Covers all essential sections of the Indian Income Tax Act</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              'Salary Income', 'HRA Exemption', 'House Property (24b)', 'Capital Gains (STCG/LTCG)',
              'Section 80C (1.5L)', 'Section 80D (Health)', 'NPS 80CCD(1B)', 'Standard Deduction',
              'Old vs New Regime', 'Surcharge & Cess', 'Tax Rebate Sec 87A', 'Form 16 Simulation',
            ].map((m, i) => (
              <div key={i} className="glass-card rounded-2xl p-4 flex items-center gap-3 border border-white/15 glass-hover">
                <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-semibold">{m}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Card */}
      <section className="py-20 px-4 relative z-10">
        <div className="container max-w-5xl mx-auto">
          <div className="glass-panel rounded-3xl p-12 text-center border border-indigo-500/40 relative overflow-hidden shadow-2xl">
            <div className="relative z-10">
              <h2 className="text-3xl sm:text-5xl font-extrabold mb-4">Ready to Become a Tax Expert?</h2>
              <p className="text-muted-foreground text-base mb-8 max-w-xl mx-auto">Join students and professionals practicing Indian Income Tax filing today.</p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <button
                  onClick={() => setShowTour(true)}
                  className="btn-real-amber px-8 py-4 text-base flex items-center gap-2"
                >
                  <Zap className="w-5 h-5 fill-white" />
                  <span>Launch Tour Flow</span>
                </button>

                <Link href="/auth/register" className="btn-real-primary px-8 py-4 text-base flex items-center gap-2">
                  <span>Start Free Now</span>
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-10 px-4 relative z-10 glass">
        <div className="container max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between text-sm text-muted-foreground gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold">₹</div>
            <span className="font-bold text-foreground">ITR Practice Portal</span>
          </div>
          <p className="text-xs">© {new Date().getFullYear()} ITR Practice Portal. Built for Indian Tax Learning & Assessment.</p>
        </div>
      </footer>
    </div>
  );
}
