'use client';

import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { simulationApi, mlApi } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import {
  Award, CheckCircle, XCircle, AlertTriangle, TrendingUp,
  ChevronLeft, Loader2, Download, Lightbulb, Target,
  Sparkles,
} from 'lucide-react';

interface AttemptResult {
  attempt: {
    id: string;
    status: string;
    score: number | null;
    rubricScores: Array<{ stepName: string; maxMarks: number; marksObtained: number; feedback: string }>;
    mistakes: Array<{ field: string; userAnswer: string; correctAnswer: string; explanation: string; category: string; severity: string }>;
    examinerComments: string | null;
    strengths: string[];
    improvements: string[];
    timeTaken: number;
    submittedAt: string;
  };
  caseStudy: {
    id: string;
    tier: number;
    title: string;
    category: string;
    narrative: string;
    correctAnswers: Record<string, unknown>;
    assessmentRubric: Record<string, unknown>;
  };
}

function getGrade(score: number): { grade: string; color: string } {
  if (score >= 90) return { grade: 'A+', color: 'text-green-400' };
  if (score >= 80) return { grade: 'A', color: 'text-green-400' };
  if (score >= 70) return { grade: 'B+', color: 'text-blue-400' };
  if (score >= 60) return { grade: 'B', color: 'text-blue-400' };
  if (score >= 50) return { grade: 'C', color: 'text-amber-400' };
  if (score >= 40) return { grade: 'D', color: 'text-orange-400' };
  return { grade: 'F', color: 'text-red-400' };
}

export default function ResultPage() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const attemptId = searchParams.get('attemptId');
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiExplanations, setAiExplanations] = useState<Record<number, string>>({});
  const [fetchingExplanation, setFetchingExplanation] = useState<number | null>(null);

  useEffect(() => {
    if (!attemptId) return;
    simulationApi.getResult(attemptId)
      .then(res => setResult(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [attemptId]);

  const fetchAiExplanation = async (mistakeIndex: number) => {
    if (aiExplanations[mistakeIndex] || fetchingExplanation !== null) return;
    setFetchingExplanation(mistakeIndex);
    try {
      const res = await mlApi.generateExplanation({
        attemptId: attemptId || '',
        mistakeIndex,
        useLlm: true,
      });
      const explanation = res.data?.data?.explanation || 'No explanation available.';
      setAiExplanations(prev => ({ ...prev, [mistakeIndex]: explanation }));
    } catch {
      setAiExplanations(prev => ({
        ...prev,
        [mistakeIndex]: 'AI explanation unavailable. Please review the correct answer above.',
      }));
    } finally {
      setFetchingExplanation(null);
    }
  };

  if (loading) return (
    <div className="p-8 flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!result) return (
    <div className="p-8 text-center text-muted-foreground">
      <AlertTriangle className="w-12 h-12 mx-auto mb-4" />
      <p>Result not found</p>
      <Link href="/simulation" className="text-indigo-400 hover:text-indigo-300 text-sm mt-4 inline-block">Back to Case Studies</Link>
    </div>
  );

  const { attempt, caseStudy } = result;
  const score = attempt.score || 0;
  const { grade, color } = getGrade(score);
  const totalMaxMarks = attempt.rubricScores?.reduce((a, s) => a + s.maxMarks, 0) || 0;
  const totalObtained = attempt.rubricScores?.reduce((a, s) => a + s.marksObtained, 0) || 0;
  const correctAnswers = caseStudy.correctAnswers as Record<string, Record<string, number> | string[] | string>;

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto animate-fade-in">
      <Link href="/simulation" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
        <ChevronLeft className="w-4 h-4" /> Back to Case Studies
      </Link>

      {/* Score Header */}
      <div className="glass-card rounded-2xl p-8 border border-white/15 shadow-xl mb-6 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Award className="w-6 h-6 text-amber-400" />
          <h1 className="text-xl font-bold">Assessment Result</h1>
        </div>
        <p className="text-sm text-muted-foreground mb-6">{caseStudy.title}</p>
        <div className="flex items-center justify-center gap-8">
          <div>
            <div className={`text-6xl font-black ${color}`}>{score}%</div>
            <div className="text-xs text-muted-foreground mt-1">Total Score</div>
          </div>
          <div className="h-16 w-px bg-white/10" />
          <div>
            <div className={`text-5xl font-black ${color}`}>{grade}</div>
            <div className="text-xs text-muted-foreground mt-1">Grade</div>
          </div>
          <div className="h-16 w-px bg-white/10" />
          <div>
            <div className="text-3xl font-bold text-indigo-300">{totalObtained}/{totalMaxMarks}</div>
            <div className="text-xs text-muted-foreground mt-1">Rubric Marks</div>
          </div>
        </div>
        <div className="flex items-center justify-center gap-4 mt-6 text-xs text-muted-foreground">
          <span>Time: {Math.floor(attempt.timeTaken / 60)}m {attempt.timeTaken % 60}s</span>
          <span>•</span>
          <span>Tier {caseStudy.tier}</span>
          <span>•</span>
          <span>{caseStudy.category}</span>
        </div>
      </div>

      {/* Strengths & Improvements */}
      <div className="grid md:grid-cols-2 gap-4 mb-6">
        {attempt.strengths.length > 0 && (
          <div className="glass-card rounded-2xl p-5 border border-green-500/20 bg-green-500/5">
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2 text-green-300">
              <CheckCircle className="w-4 h-4" /> Strengths
            </h3>
            <div className="space-y-2">
              {attempt.strengths.map((s, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-3.5 h-3.5 text-green-400 flex-shrink-0" />
                  <span>{s}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        {attempt.improvements.length > 0 && (
          <div className="glass-card rounded-2xl p-5 border border-amber-500/20 bg-amber-500/5">
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2 text-amber-300">
              <TrendingUp className="w-4 h-4" /> Areas for Improvement
            </h3>
            <div className="space-y-2">
              {attempt.improvements.map((s, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                  <span>{s}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Examiner Comments */}
      {attempt.examinerComments && (
        <div className="glass-card rounded-2xl p-6 border border-white/15 shadow-xl mb-6">
          <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-400" /> ICAI Examiner Comments
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground">{attempt.examinerComments}</p>
        </div>
      )}

      {/* Rubric Breakdown */}
      {attempt.rubricScores && attempt.rubricScores.length > 0 && (
        <div className="glass-card rounded-2xl p-6 border border-white/15 shadow-xl mb-6">
          <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
            <Target className="w-4 h-4 text-indigo-400" /> Step-by-Step Rubric Assessment
          </h3>
          <div className="space-y-3">
            {attempt.rubricScores.map((step, i) => {
              const ratio = step.maxMarks > 0 ? step.marksObtained / step.maxMarks : 0;
              const barColor = ratio >= 0.8 ? 'bg-green-500' : ratio >= 0.5 ? 'bg-amber-500' : 'bg-red-500';
              return (
                <div key={i} className="glass rounded-xl p-4 border border-white/10">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">{step.stepName}</span>
                    <span className="text-sm font-bold">{step.marksObtained}/{step.maxMarks}</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden mb-2">
                    <div className={`h-full ${barColor} rounded-full transition-all`} style={{ width: `${ratio * 100}%` }} />
                  </div>
                  <p className="text-xs text-muted-foreground">{step.feedback}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Mistakes */}
      {attempt.mistakes && attempt.mistakes.length > 0 && (
        <div className="glass-card rounded-2xl p-6 border border-white/15 shadow-xl mb-6">
          <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
            <XCircle className="w-4 h-4 text-red-400" /> Mistakes &amp; Corrections ({attempt.mistakes.length})
          </h3>
          <div className="space-y-3">
            {attempt.mistakes.map((mistake, i) => (
              <div key={i} className={`glass rounded-xl p-4 border ${mistake.severity === 'HIGH' ? 'border-red-500/30 bg-red-500/5' : mistake.severity === 'MEDIUM' ? 'border-amber-500/30 bg-amber-500/5' : 'border-white/10'}`}>
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <span className="text-sm font-medium">{mistake.field}</span>
                    <span className="text-xs text-muted-foreground ml-2">({mistake.category})</span>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded ${mistake.severity === 'HIGH' ? 'bg-red-500/20 text-red-300' : mistake.severity === 'MEDIUM' ? 'bg-amber-500/20 text-amber-300' : 'bg-white/10 text-muted-foreground'}`}>
                    {mistake.severity}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div><span className="text-muted-foreground">Your Answer:</span> <span className="text-red-300 font-medium">{mistake.userAnswer}</span></div>
                  <div><span className="text-muted-foreground">Correct Answer:</span> <span className="text-green-300 font-medium">{mistake.correctAnswer}</span></div>
                </div>
                <p className="text-xs text-muted-foreground mt-2">{mistake.explanation}</p>

                {/* AI Explanation */}
                {aiExplanations[i] ? (
                  <div className="mt-3 p-3 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                      <span className="text-xs font-medium text-indigo-300">AI Explanation</span>
                    </div>
                    <p className="text-xs text-foreground/80 leading-relaxed">{aiExplanations[i]}</p>
                  </div>
                ) : (
                  <button
                    onClick={() => fetchAiExplanation(i)}
                    disabled={fetchingExplanation !== null}
                    className="mt-3 flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 disabled:opacity-50 transition-colors"
                  >
                    {fetchingExplanation === i ? (
                      <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Generating AI explanation...</>
                    ) : (
                      <><Sparkles className="w-3.5 h-3.5" /> Get AI explanation for this mistake</>
                    )}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Correct Answers Reference */}
      <div className="glass-card rounded-2xl p-6 border border-white/15 shadow-xl mb-6">
        <h3 className="font-semibold text-sm mb-4">Correct Answers Reference</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          {correctAnswers.recommendedRegime && (
            <div><span className="text-muted-foreground">Recommended Regime:</span> <span className="font-medium text-indigo-300">{correctAnswers.recommendedRegime as string}</span></div>
          )}
          {correctAnswers.taxLiability && (
            <>
              <div><span className="text-muted-foreground">Tax (Old):</span> <span className="font-medium">{formatCurrency((correctAnswers.taxLiability as Record<string, number>).old)}</span></div>
              <div><span className="text-muted-foreground">Tax (New):</span> <span className="font-medium">{formatCurrency((correctAnswers.taxLiability as Record<string, number>).new)}</span></div>
            </>
          )}
          {correctAnswers.totalDeductions !== undefined && (
            <div><span className="text-muted-foreground">Total Deductions:</span> <span className="font-medium">{formatCurrency(correctAnswers.totalDeductions as unknown as number)}</span></div>
          )}
          {correctAnswers.incomeHeads && (
            <div className="col-span-2"><span className="text-muted-foreground">Income Heads:</span> <span className="font-medium">{(correctAnswers.incomeHeads as string[]).join(', ')}</span></div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-center gap-4">
        <Link href="/simulation" className="flex items-center gap-2 px-5 py-2.5 border border-white/10 rounded-xl text-sm hover:border-white/20 transition-all">
          <ChevronLeft className="w-4 h-4" /> Back to Case Studies
        </Link>
        <Link href={`/simulation/${id}`} className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-all">
          <Target className="w-4 h-4" /> Retry Case Study
        </Link>
      </div>
    </div>
  );
}
