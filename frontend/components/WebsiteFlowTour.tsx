'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import {
  Sparkles,
  X,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Play,
  Calculator,
  Award,
  BookOpen,
  UserCheck,
  ShieldCheck,
  Zap,
  ArrowRight,
  TrendingUp,
  FileText
} from 'lucide-react';

interface FlowStep {
  title: string;
  subtitle: string;
  badge: string;
  icon: React.ReactNode;
  content: React.ReactNode;
}

export function WebsiteFlowTour({ autoOpen = false }: { autoOpen?: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [demoLoginLoading, setDemoLoginLoading] = useState<string | null>(null);
  const [loginError, setLoginError] = useState('');
  
  const router = useRouter();
  const { login, isAuthenticated } = useAuthStore();

  useEffect(() => {
    const hasSeenTour = localStorage.getItem('itr_website_flow_seen');
    if (autoOpen || !hasSeenTour) {
      setIsOpen(true);
    }
  }, [autoOpen]);

  const handleClose = () => {
    localStorage.setItem('itr_website_flow_seen', 'true');
    setIsOpen(false);
  };

  const handleQuickDemoLogin = async (role: 'STUDENT' | 'ADMIN') => {
    setDemoLoginLoading(role);
    setLoginError('');
    try {
      const email = role === 'ADMIN' ? 'admin@itrportal.com' : 'student@itrportal.com';
      const password = role === 'ADMIN' ? 'Admin@1234' : 'Student@1234';
      await login(email, password);
      localStorage.setItem('itr_website_flow_seen', 'true');
      setIsOpen(false);
      router.push('/dashboard');
    } catch (err: any) {
      setLoginError(err.response?.data?.message || 'Login failed. Please verify backend server.');
    } finally {
      setDemoLoginLoading(null);
    }
  };

  const steps: FlowStep[] = [
    {
      title: "Welcome to Indian ITR Portal",
      subtitle: "Your complete gamified Indian Income Tax practice & assessment platform.",
      badge: "Platform Overview",
      icon: <Sparkles className="w-8 h-8 text-indigo-400" />,
      content: (
        <div className="space-y-4 text-left">
          <div className="p-4 rounded-xl glass-card border border-indigo-500/30 bg-gradient-to-r from-indigo-950/40 via-purple-950/40 to-background shadow-lg">
            <h4 className="font-semibold text-indigo-300 mb-1 flex items-center gap-2 text-sm">
              <Zap className="w-4 h-4 text-amber-400 fill-amber-400" /> Key Educational Goals
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Master real-world Indian tax scenario filing under AY 2024-25 & AY 2025-26. Calculate salary components, exemption limits under 80C, 80D, HRA, Section 24(b), and analyze Old vs New Tax regimes.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl glass border border-white/15 hover:border-emerald-500/40 transition-colors">
              <div className="font-semibold text-emerald-400 mb-1 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Interactive Practice
              </div>
              <p className="text-muted-foreground text-[11px]">Real scenarios for Salaried Professionals, House Property & Capital Gains.</p>
            </div>
            <div className="p-3.5 rounded-xl glass border border-white/15 hover:border-purple-500/40 transition-colors">
              <div className="font-semibold text-purple-400 mb-1 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4" /> Regime Optimizer
              </div>
              <p className="text-muted-foreground text-[11px]">Instant live comparison of Old vs New Tax regime savings.</p>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "1-Click Quick Turn-On & Login",
      subtitle: "Instant demo authentication without manual setup.",
      badge: "Quick Access",
      icon: <UserCheck className="w-8 h-8 text-emerald-400" />,
      content: (
        <div className="space-y-4 text-left">
          <p className="text-xs text-muted-foreground">
            Launch into the website instantly by logging in with pre-configured demo credentials below:
          </p>

          {loginError && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
              {loginError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => handleQuickDemoLogin('STUDENT')}
              disabled={demoLoginLoading !== null}
              className="p-4 rounded-xl glass border border-indigo-500/30 hover:border-indigo-500 transition-all text-left group hover:scale-[1.02] cursor-pointer shadow-lg"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-indigo-300 px-2 py-0.5 rounded bg-indigo-500/20">Student Account</span>
                <Play className="w-4 h-4 text-indigo-400 group-hover:translate-x-1 transition-transform" />
              </div>
              <div className="font-bold text-sm text-foreground">student@itrportal.com</div>
              <div className="text-[11px] text-muted-foreground mt-1">Full access to Practice Cases, Quizzes, XP & Badges.</div>
              {demoLoginLoading === 'STUDENT' && <div className="text-[10px] text-indigo-400 mt-2 animate-pulse font-medium">Logging in...</div>}
            </button>

            <button
              onClick={() => handleQuickDemoLogin('ADMIN')}
              disabled={demoLoginLoading !== null}
              className="p-4 rounded-xl glass border border-purple-500/30 hover:border-purple-500 transition-all text-left group hover:scale-[1.02] cursor-pointer shadow-lg"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-purple-300 px-2 py-0.5 rounded bg-purple-500/20">Admin Panel</span>
                <ShieldCheck className="w-4 h-4 text-purple-400 group-hover:translate-x-1 transition-transform" />
              </div>
              <div className="font-bold text-sm text-foreground">admin@itrportal.com</div>
              <div className="text-[11px] text-muted-foreground mt-1">Manage tax rules, scenarios, quizzes & view user analytics.</div>
              {demoLoginLoading === 'ADMIN' && <div className="text-[10px] text-purple-400 mt-2 animate-pulse font-medium">Logging in...</div>}
            </button>
          </div>
        </div>
      )
    },
    {
      title: "Step 1: Practice & Filing Simulator",
      subtitle: "Step-by-step guidance to file tax returns correctly.",
      badge: "Core Workflow",
      icon: <Calculator className="w-8 h-8 text-cyan-400" />,
      content: (
        <div className="space-y-3 text-left">
          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded-xl glass border border-white/10 flex items-start gap-3">
              <span className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-bold text-xs shrink-0">1</span>
              <div>
                <span className="font-bold text-foreground">Pick a Practice Scenario:</span>
                <p className="text-muted-foreground text-[11px]">Select scenarios ranging from Beginner (Salaried Employee) to Advanced (Multiple Income Sources).</p>
              </div>
            </div>

            <div className="p-3 rounded-xl glass border border-white/10 flex items-start gap-3">
              <span className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-bold text-xs shrink-0">2</span>
              <div>
                <span className="font-bold text-foreground">Classify Income & Deductions:</span>
                <p className="text-muted-foreground text-[11px]">Enter Gross Salary, calculate HRA exemptions, and classify Section 80C, 80D, 80CCD deductions.</p>
              </div>
            </div>

            <div className="p-3 rounded-xl glass border border-white/10 flex items-start gap-3">
              <span className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-bold text-xs shrink-0">3</span>
              <div>
                <span className="font-bold text-foreground">Select Optimal Tax Regime:</span>
                <p className="text-muted-foreground text-[11px]">Compare tax output under Old vs New Regime to pick the strategy that minimizes tax liability.</p>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "Step 2: Instant Assessment & PDF Report",
      subtitle: "Automated scoring engine with detailed feedback.",
      badge: "Evaluation Engine",
      icon: <FileText className="w-8 h-8 text-amber-400" />,
      content: (
        <div className="space-y-3 text-left">
          <div className="p-3.5 rounded-xl glass border border-amber-500/30 space-y-2 text-xs">
            <div className="font-bold text-amber-400 mb-1">Scoring Breakdown (100% Total):</div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="p-2 rounded-lg bg-white/5 border border-white/5">• Income Classification: <span className="font-bold text-indigo-300">30%</span></div>
              <div className="p-2 rounded-lg bg-white/5 border border-white/5">• Deductions Accuracy: <span className="font-bold text-indigo-300">30%</span></div>
              <div className="p-2 rounded-lg bg-white/5 border border-white/5">• Tax Calculation: <span className="font-bold text-indigo-300">20%</span></div>
              <div className="p-2 rounded-lg bg-white/5 border border-white/5">• Regime Strategy: <span className="font-bold text-indigo-300">10%</span></div>
              <div className="p-2 rounded-lg col-span-2 bg-white/5 border border-white/5">• Speed & Time Efficiency: <span className="font-bold text-indigo-300">10%</span></div>
            </div>
          </div>
          <p className="text-[11px] text-muted-foreground">
            Upon submission, receive a downloadable printable PDF report detailing income breakdowns, error analysis, and recommendations.
          </p>
        </div>
      )
    },
    {
      title: "Step 3: Gamification, Quizzes & Hub",
      subtitle: "Level up, earn badges, and test tax expertise.",
      badge: "Gamification & Study",
      icon: <Award className="w-8 h-8 text-purple-400" />,
      content: (
        <div className="space-y-3 text-left">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl glass border border-purple-500/30 text-center">
              <div className="text-xl font-bold text-purple-400 mb-0.5">XP & Levels</div>
              <p className="text-[11px] text-muted-foreground">Earn XP for accurate filings & daily streaks to unlock higher ranks.</p>
            </div>
            <div className="p-3.5 rounded-xl glass border border-pink-500/30 text-center">
              <div className="text-xl font-bold text-pink-400 mb-0.5">Badges</div>
              <p className="text-[11px] text-muted-foreground">Collect achievements like "Tax Rookie", "Regime Optimizer" & "80C Master".</p>
            </div>
          </div>
          <div className="p-3.5 rounded-xl glass border border-white/15 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-emerald-400" />
              <span className="font-medium">Interactive Quiz & Article Hub Available</span>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">Included</span>
          </div>
        </div>
      )
    }
  ];

  const currentStepData = steps[currentStep];

  return (
    <>
      {/* Floating launcher 3D button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 px-5 py-3 rounded-full btn-real-amber text-white font-bold text-sm shadow-2xl hover:scale-105 active:scale-95 transition-all"
      >
        <Sparkles className="w-4 h-4 animate-spin text-white fill-white" style={{ animationDuration: '4s' }} />
        <span>⚡ Website Tour & Flow</span>
      </button>

      {/* Modal Dialog */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-fade-in">
          <div className="relative w-full max-w-lg glass-panel border border-white/20 rounded-2xl shadow-2xl overflow-hidden bg-card text-card-foreground">
            {/* Header / Progress bar */}
            <div className="p-6 border-b border-white/10 bg-gradient-to-r from-indigo-950/60 via-purple-950/40 to-background">
              <div className="flex items-center justify-between mb-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold border border-indigo-500/30">
                  {currentStepData.badge}
                </div>
                <button
                  onClick={handleClose}
                  className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl glass border border-indigo-500/30">
                  {currentStepData.icon}
                </div>
                <div>
                  <h3 className="text-xl font-bold">{currentStepData.title}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{currentStepData.subtitle}</p>
                </div>
              </div>

              {/* Progress step indicators */}
              <div className="flex gap-1.5 mt-5">
                {steps.map((_, idx) => (
                  <div
                    key={idx}
                    onClick={() => setCurrentStep(idx)}
                    className={`h-1.5 flex-1 rounded-full transition-all cursor-pointer ${
                      idx === currentStep
                        ? 'bg-gradient-to-r from-indigo-400 to-purple-400 shadow-md shadow-indigo-500/50'
                        : idx < currentStep
                        ? 'bg-indigo-500/40'
                        : 'bg-white/10'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Body */}
            <div className="p-6">{currentStepData.content}</div>

            {/* Footer */}
            <div className="p-4 border-t border-white/10 glass bg-black/40 flex items-center justify-between">
              <button
                onClick={() => setCurrentStep((prev) => Math.max(0, prev - 1))}
                disabled={currentStep === 0}
                className="btn-real-secondary px-4 py-2 text-xs flex items-center gap-1.5 disabled:opacity-30"
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>

              <div className="text-xs text-muted-foreground font-mono font-medium">
                Step {currentStep + 1} of {steps.length}
              </div>

              {currentStep < steps.length - 1 ? (
                <button
                  onClick={() => setCurrentStep((prev) => Math.min(steps.length - 1, prev + 1))}
                  className="btn-real-primary px-5 py-2 text-xs flex items-center gap-1.5"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={() => {
                    handleClose();
                    if (isAuthenticated) {
                      router.push('/dashboard');
                    } else {
                      handleQuickDemoLogin('STUDENT');
                    }
                  }}
                  className="btn-real-emerald px-5 py-2 text-xs flex items-center gap-1.5"
                >
                  Start Portal Now <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
