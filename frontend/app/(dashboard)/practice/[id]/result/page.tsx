'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useParams } from 'next/navigation';
import { attemptsApi, recommendationsApi, reportsApi } from '@/lib/api';
import { formatCurrency, getScoreColor, getScoreBg } from '@/lib/utils';
import Link from 'next/link';
import {
  CheckCircle, XCircle, AlertTriangle, ArrowRight, Download,
  BookOpen, Lightbulb, Trophy, TrendingUp, Loader2
} from 'lucide-react';
import { RadialBarChart, RadialBar, ResponsiveContainer } from 'recharts';

interface AttemptResult {
  id: string;
  totalScore: number;
  selectedRegime: string;
  scoring: {
    totalScore: number;
    grade: string;
    incomeClassification: { score: number; weight: number };
    deductionClassification: { score: number; weight: number };
    taxCalculation: { score: number; weight: number };
    optimization: { score: number; weight: number };
    quiz: { score: number; weight: number };
  };
  userAnswers: {
    deductionClassification: Record<string, string>;
  };
  practiceCase: {
    title: string;
    correctAnswers: {
      deductionClassification: Record<string, string>;
      recommendedRegime: string;
    };
  };
}

interface Mistake {
  field: string;
  userAnswer: string;
  correctAnswer: string;
  explanation: string;
  category: string;
  severity: string;
  articleSlug?: string;
}

interface Recommendation {
  id: string;
  title: string;
  section: string;
  currentUtilization: number;
  maximumLimit: number;
  remainingLimit: number;
  potentialTaxSaving: number;
  priority: string;
  description: string;
}

export default function ResultPage() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const attemptId = searchParams.get('attemptId');
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!attemptId) return;
      try {
        const res = await attemptsApi.getResult(attemptId);
        const attempt = res.data.data;
        setResult(attempt);

        // Generate mistakes from scoring comparison
        const userDed = attempt.userAnswers?.deductionClassification || {};
        const correctDed = attempt.practiceCase?.correctAnswers?.deductionClassification || {};
        const mistakeList: Mistake[] = [];
        Object.entries(correctDed).forEach(([desc, correct]) => {
          const user = userDed[desc];
          if (user !== correct) {
            mistakeList.push({
              field: desc,
              userAnswer: user || 'Not classified',
              correctAnswer: correct as string,
              explanation: `${desc} should be classified under Section ${correct}.`,
              category: 'Deduction Classification',
              severity: 'HIGH',
            });
          }
        });
        setMistakes(mistakeList);

        // Load recommendations
        const recRes = await recommendationsApi.generate({
          grossIncome: attempt.userAnswers?.incomeData?.salary?.annualCTC || 1200000,
          age: 30,
          currentDeductions: {
            section80C: 150000,
            section80D: 25000,
            section80CCD1B: 0,
            homeLoanInterest: 0,
            hra: attempt.userAnswers?.incomeData?.salary?.hra || 0,
            rentPaid: attempt.userAnswers?.incomeData?.salary?.rentPaid || 0,
            isMetroCity: true,
          },
          hasHomeLoan: false,
          assessmentYear: 'AY_2025_26',
        });
        setRecommendations(recRes.data.data?.recommendations?.slice(0, 3) || []);
      } catch (err) {
        console.error('Failed to load result', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [attemptId]);

  const handleDownloadPDF = async () => {
    if (!attemptId) return;
    setGenerating(true);
    try {
      const res = await reportsApi.generate(attemptId);
      const url = `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '')}${res.data.data.url}`;
      window.open(url, '_blank');
    } catch (err) {
      console.error('PDF generation failed', err);
    } finally {
      setGenerating(false);
    }
  };

  if (loading) return (
    <div className="p-8 flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!result) return (
    <div className="p-8 text-center text-muted-foreground">
      <AlertTriangle className="w-12 h-12 mx-auto mb-4 opacity-50" />
      <p>Result not found</p>
    </div>
  );

  const score = result.totalScore || 0;
  const scoring = result.scoring;
  const radialData = [{ value: score, fill: score >= 80 ? '#22c55e' : score >= 60 ? '#f59e0b' : '#ef4444' }];

  return (
    <div className="p-8 max-w-4xl mx-auto animate-fade-in space-y-6">
      {/* Header */}
      <div className="glass rounded-2xl p-6 border border-white/10">
        <h1 className="text-xl font-bold mb-1">{result.practiceCase?.title}</h1>
        <p className="text-sm text-muted-foreground">Assessment Complete</p>
      </div>

      {/* Score Card */}
      <div className="glass rounded-2xl p-8 border border-white/10">
        <div className="flex flex-col md:flex-row items-center gap-8">
          {/* Radial Score */}
          <div className="relative w-48 h-48 flex-shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart cx="50%" cy="50%" innerRadius="70%" outerRadius="90%" data={radialData} startAngle={90} endAngle={-270}>
                <RadialBar dataKey="value" cornerRadius={8} background={{ fill: '#1e293b' }} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-4xl font-bold ${getScoreColor(score)}`}>{score}%</span>
              <span className={`text-lg font-bold mt-1 px-3 py-1 rounded-full ${getScoreBg(score)}`}>Grade {scoring?.grade}</span>
            </div>
          </div>

          {/* Score Breakdown */}
          <div className="flex-1 w-full">
            <h3 className="font-semibold mb-4">Score Breakdown</h3>
            <div className="space-y-3">
              {scoring && [
                { label: 'Income Classification', key: 'incomeClassification', weight: '30%' },
                { label: 'Deduction Classification', key: 'deductionClassification', weight: '30%' },
                { label: 'Tax Calculation', key: 'taxCalculation', weight: '20%' },
                { label: 'Optimization', key: 'optimization', weight: '10%' },
                { label: 'Quiz Score', key: 'quiz', weight: '10%' },
              ].map(({ label, key, weight }) => {
                const cat = scoring[key as keyof typeof scoring] as { score: number; weight: number } | undefined;
                const catScore = cat?.score || 0;
                return (
                  <div key={key}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">{label} <span className="text-indigo-400">({weight})</span></span>
                      <span className={`font-semibold ${getScoreColor(catScore)}`}>{catScore}%</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all ${catScore >= 80 ? 'bg-green-500' : catScore >= 60 ? 'bg-amber-500' : 'bg-red-500'}`}
                        style={{ width: `${catScore}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Mistakes */}
      {mistakes.length > 0 && (
        <div className="glass rounded-2xl p-6 border border-red-500/20">
          <h3 className="font-semibold mb-4 flex items-center gap-2 text-red-400">
            <XCircle className="w-5 h-5" /> Mistakes to Review ({mistakes.length})
          </h3>
          <div className="space-y-3">
            {mistakes.map((m, i) => (
              <div key={i} className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                <div className="flex items-start justify-between mb-2">
                  <p className="font-medium text-sm">{m.field}</p>
                  <span className="text-xs px-2 py-0.5 rounded bg-red-500/20 text-red-400">{m.severity}</span>
                </div>
                <div className="grid grid-cols-2 gap-3 mb-2 text-xs">
                  <div className="p-2 rounded bg-red-500/10 border border-red-500/20">
                    <span className="text-muted-foreground">Your answer: </span>
                    <span className="text-red-400 font-medium">{m.userAnswer}</span>
                  </div>
                  <div className="p-2 rounded bg-green-500/10 border border-green-500/20">
                    <span className="text-muted-foreground">Correct: </span>
                    <span className="text-green-400 font-medium">{m.correctAnswer}</span>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">{m.explanation}</p>
                {m.articleSlug && (
                  <Link href={`/learning/${m.articleSlug}`} className="inline-flex items-center gap-1 mt-2 text-xs text-indigo-400 hover:text-indigo-300">
                    <BookOpen className="w-3 h-3" /> Read more <ArrowRight className="w-3 h-3" />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <div className="glass rounded-2xl p-6 border border-white/10">
          <h3 className="font-semibold mb-4 flex items-center gap-2 text-amber-400">
            <Lightbulb className="w-5 h-5" /> Tax Saving Recommendations
          </h3>
          <div className="space-y-3">
            {recommendations.map((rec) => (
              <div key={rec.id} className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-medium text-sm">{rec.title}</p>
                    <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">{rec.section}</span>
                  </div>
                  {rec.potentialTaxSaving > 0 && (
                    <div className="text-right">
                      <div className="text-xs text-muted-foreground">Save up to</div>
                      <div className="text-sm font-bold text-green-400">{formatCurrency(rec.potentialTaxSaving)}</div>
                    </div>
                  )}
                </div>
                {rec.maximumLimit > 0 && (
                  <div className="mb-2">
                    <div className="flex justify-between text-xs mb-1 text-muted-foreground">
                      <span>Utilized: {formatCurrency(rec.currentUtilization)}</span>
                      <span>Limit: {formatCurrency(rec.maximumLimit)}</span>
                    </div>
                    <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-500 rounded-full" style={{ width: `${Math.min(100, (rec.currentUtilization / rec.maximumLimit) * 100)}%` }} />
                    </div>
                  </div>
                )}
                <p className="text-xs text-muted-foreground">{rec.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-4">
        <button onClick={handleDownloadPDF} disabled={generating}
          className="flex items-center gap-2 px-5 py-2.5 glass border border-white/20 hover:border-indigo-500/50 rounded-xl text-sm font-medium transition-all">
          {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
          Download PDF Report
        </button>
        <Link href="/practice" className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-all">
          <BookOpen className="w-4 h-4" /> Try Another Case
        </Link>
        <Link href="/learning" className="flex items-center gap-2 px-5 py-2.5 glass border border-white/20 hover:border-indigo-500/50 rounded-xl text-sm font-medium transition-all">
          <Trophy className="w-4 h-4 text-amber-400" /> Learning Center
        </Link>
      </div>
    </div>
  );
}
