'use client';

import { useEffect, useState } from 'react';
import { quizApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { CheckCircle, XCircle, Clock, Trophy, ArrowRight, Loader2, GraduationCap, RefreshCw, Target, Flame, Zap } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface Question {
  id: string;
  question: string;
  options: string[];
  category: string;
  difficulty: string;
  points: number;
}

interface QuizResult {
  results: Array<{
    questionId: string;
    question: string;
    selectedAnswer: number;
    correctAnswer: number;
    isCorrect: boolean;
    explanation: string;
    points: number;
  }>;
  totalScore: number;
  correct: number;
  total: number;
  scorePercent: number;
}

interface QuizStats {
  totalQuizzes: number;
  avgScore: number;
  bestScore: number;
  totalCorrect: number;
}

const QUIZ_MODES = [
  { value: 'quick', label: 'Quick Quiz', count: 10, desc: '10 random questions' },
  { value: 'category', label: 'By Category', count: 10, desc: 'Pick a category' },
  { value: 'timed', label: 'Timed Challenge', count: 15, desc: '15 questions, 30s each' },
  { value: 'mock', label: 'Mock Exam', count: 25, desc: '25 questions, comprehensive' },
] as const;

const CATEGORIES = ['Income Tax Basics', '80C', '80D', 'Capital Gains', 'HRA', 'Tax Regimes', 'ITR Forms', 'Presumptive Tax', 'TDS', 'GST Basics', 'ITC', 'GSTR-1', 'GSTR-3B', 'Composition', 'RCM'];

export default function QuizPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [startTime, setStartTime] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [phase, setPhase] = useState<'setup' | 'quiz' | 'result'>('setup');
  const [mode, setMode] = useState<typeof QUIZ_MODES[number]['value']>('quick');
  const [category, setCategory] = useState('');
  const [stats, setStats] = useState<QuizStats | null>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  useEffect(() => {
    quizApi.getStats().then(res => setStats(res.data.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (timeLeft === null || phase !== 'quiz') return;
    if (timeLeft <= 0) {
      handleSubmit();
      return;
    }
    const timer = setTimeout(() => setTimeLeft(t => (t ?? 1) - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, phase]);

  const loadQuestions = async () => {
    setLoading(true);
    setPhase('quiz');
    setCurrentQ(0);
    setSelected({});
    setQuizResult(null);
    try {
      const modeConfig = QUIZ_MODES.find(m => m.value === mode)!;
      const count = modeConfig.count;
      const res = await quizApi.getRandom(count, mode === 'category' ? category : undefined);
      setQuestions(res.data.data || []);
      setStartTime({ [res.data.data[0]?.id]: Date.now() });
      if (mode === 'timed') setTimeLeft(30 * count);
      else setTimeLeft(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (questionId: string, optionIndex: number) => {
    if (selected[questionId] !== undefined) return;
    setSelected(prev => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleNext = () => {
    const nextIdx = currentQ + 1;
    if (nextIdx < questions.length) {
      setCurrentQ(nextIdx);
      setStartTime(prev => ({ ...prev, [questions[nextIdx].id]: Date.now() }));
    }
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const answers = Object.entries(selected).map(([questionId, selectedAnswer]) => ({
        questionId,
        selectedAnswer,
        timeTakenSec: Math.floor((Date.now() - (startTime[questionId] || Date.now())) / 1000),
      }));
      const res = await quizApi.submit(answers);
      setQuizResult(res.data.data);
      setPhase('result');
      setTimeLeft(null);
      quizApi.getStats().then(res => setStats(res.data.data)).catch(() => {});
    } catch (err) {
      console.error('Submit failed', err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="p-8 flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-2 border-muted-foreground/30 border-t-foreground rounded-full animate-spin" />
    </div>
  );

  // ─── Setup Phase ───────────────────────────────────────────────────────────
  if (phase === 'setup') return (
    <div className="p-6 lg:p-12 max-w-4xl mx-auto page-fade">
      <div className="mb-10">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground">Knowledge Quiz</h1>
        <p className="text-muted-foreground mt-1 text-[14px]">Test your tax knowledge and earn XP</p>
      </div>

      {/* Stats — unified strip with hairline dividers */}
      {stats && (
        <div className="glass-card rounded-2xl grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-border overflow-hidden mb-8">
          {[
            { label: 'Quizzes Taken', value: stats.totalQuizzes },
            { label: 'Best Score', value: `${stats.bestScore}%` },
            { label: 'Avg Score', value: `${stats.avgScore}%` },
            { label: 'Total Correct', value: stats.totalCorrect },
          ].map((s, i) => (
            <div key={i} className="p-5">
              <div className="text-2xl font-semibold tabular-nums text-foreground">{s.value}</div>
              <div className="text-[12px] text-muted-foreground mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Mode Selection */}
      <div className="glass-card rounded-2xl p-6 mb-6">
        <h3 className="text-[15px] font-semibold text-foreground mb-4">Choose Quiz Mode</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {QUIZ_MODES.map(m => (
            <button key={m.value} onClick={() => setMode(m.value)}
              className={`p-4 rounded-xl border text-left transition-colors ${mode === m.value ? 'bg-primary/10 border-primary/40' : 'border-border hover:border-muted-foreground/40'}`}>
              <div className="font-medium text-[14px] text-foreground mb-1">{m.label}</div>
              <div className="text-[12px] text-muted-foreground">{m.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Category Selection */}
      {mode === 'category' && (
        <div className="glass-card rounded-2xl p-6 mb-6">
          <h3 className="text-[15px] font-semibold text-foreground mb-4">Select Category</h3>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setCategory(cat)}
                className={`px-3 py-2 text-[12px] rounded-lg border transition-colors ${category === cat ? 'bg-primary/15 border-primary/40 text-primary' : 'border-border text-muted-foreground hover:border-muted-foreground/40'}`}>
                {cat}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Start Button */}
      <div className="text-center">
        <button onClick={loadQuestions} disabled={mode === 'category' && !category}
          className="px-8 py-3 bg-primary text-primary-foreground rounded-full text-[14px] font-medium transition-opacity hover:opacity-90 disabled:opacity-40">
          Start Quiz
        </button>
        {mode === 'category' && !category && <p className="text-[12px] text-muted-foreground mt-2">Select a category first</p>}
      </div>
    </div>
  );

  // ─── Result Phase ──────────────────────────────────────────────────────────
  if (phase === 'result' && quizResult) return (
    <div className="p-6 lg:p-12 max-w-3xl mx-auto page-fade space-y-6">
      <div className="glass-card rounded-2xl p-8 text-center">
        <h1 className="text-2xl font-semibold text-foreground mb-3">Quiz Complete</h1>
        <div className="text-6xl font-semibold tabular-nums text-foreground mb-2">{quizResult.scorePercent}%</div>
        <p className="text-muted-foreground text-[14px]">{quizResult.correct} out of {quizResult.total} correct</p>
        <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-[13px] font-medium">
          +{quizResult.totalScore} XP earned
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-[15px] font-semibold text-foreground">Answer Review</h3>
        {quizResult.results.map((r, i) => (
          <div key={r.questionId} className={`glass-card rounded-xl p-4 border-l-2 ${r.isCorrect ? 'border-l-green-500' : 'border-l-red-500'}`}>
            <div className="flex items-start gap-3 mb-3">
              {r.isCorrect ? <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />}
              <div>
                <p className="text-[14px] font-medium text-foreground">{i + 1}. {r.question}</p>
                {!r.isCorrect && (
                  <p className="text-[12px] text-muted-foreground mt-1">
                    Your answer: <span className="text-red-400">{questions.find(q => q.id === r.questionId)?.options[r.selectedAnswer]}</span>
                  </p>
                )}
                <p className="text-[12px] text-muted-foreground">
                  Correct: <span className="text-green-500">{questions.find(q => q.id === r.questionId)?.options[r.correctAnswer]}</span>
                </p>
              </div>
            </div>
            <div className="ml-7 p-3 rounded-lg bg-secondary">
              <p className="text-[12px] text-muted-foreground"><span className="text-foreground font-medium">Explanation:</span> {r.explanation}</p>
            </div>
          </div>
        ))}
      </div>

      <button onClick={() => setPhase('setup')} className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full text-[14px] font-medium transition-colors">
        <RefreshCw className="w-4 h-4" /> Take Another Quiz
      </button>
    </div>
  );

  // ─── Quiz Phase ────────────────────────────────────────────────────────────
  const question = questions[currentQ];
  if (!question) return null;

  const answered = Object.keys(selected).length;
  const isLast = currentQ === questions.length - 1;
  const hasAnswered = selected[question.id] !== undefined;

  return (
    <div className="p-6 lg:p-12 max-w-3xl mx-auto page-fade">
      {/* Progress + Timer */}
      <div className="flex items-center justify-between mb-2 text-[13px]">
        <span className="text-muted-foreground">Question {currentQ + 1} of {questions.length}</span>
        <div className="flex items-center gap-4">
          {timeLeft !== null && (
            <span className={`flex items-center gap-1 font-mono font-medium tabular-nums ${timeLeft < 30 ? 'text-red-400' : 'text-muted-foreground'}`}>
              <Clock className="w-3.5 h-3.5" /> {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
            </span>
          )}
          <span className="text-muted-foreground flex items-center gap-1"><Target className="w-3.5 h-3.5" /> {answered} answered</span>
        </div>
      </div>
      <div className="h-1.5 bg-secondary rounded-full mb-8 overflow-hidden">
        <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${((currentQ + 1) / questions.length) * 100}%` }} />
      </div>

      {/* Question */}
      <div className="glass-card rounded-2xl p-8 mb-6">
        <div className="flex items-center gap-2 mb-6">
          <span className="text-[11px] px-2 py-1 rounded bg-primary/15 text-primary font-medium">{question.category}</span>
          <span className="text-[11px] px-2 py-1 rounded bg-secondary text-muted-foreground font-medium">{question.points} pts</span>
          <span className={`text-[11px] px-2 py-1 rounded font-medium ${question.difficulty === 'BEGINNER' ? 'bg-green-500/15 text-green-500' : question.difficulty === 'INTERMEDIATE' ? 'bg-amber-500/15 text-amber-500' : 'bg-red-500/15 text-red-500'}`}>{question.difficulty}</span>
        </div>
        <h2 className="text-[17px] font-medium text-foreground mb-6 leading-relaxed">{question.question}</h2>
        <div className="space-y-3">
          {question.options.map((opt, i) => {
            const isSelected = selected[question.id] === i;
            const isAnswered = selected[question.id] !== undefined;
            return (
              <button key={i} onClick={() => handleSelect(question.id, i)}
                className={`w-full text-left px-4 py-3.5 rounded-xl border transition-colors text-[14px] ${isSelected ? 'bg-primary/10 border-primary/40 text-foreground' : isAnswered ? 'border-border text-muted-foreground cursor-not-allowed' : 'border-border hover:border-primary/30 hover:bg-accent/50 cursor-pointer'}`}>
                <span className="font-medium mr-3 text-muted-foreground">{String.fromCharCode(65 + i)}.</span>
                {opt}
              </button>
            );
          })}
        </div>
      </div>

      {/* Nav */}
      <div className="flex items-center justify-between">
        <div className="flex gap-1">
          {questions.map((_, i) => (
            <div key={i} className={`h-1.5 rounded-full transition-all ${i === currentQ ? 'bg-primary w-6' : selected[questions[i]?.id] !== undefined ? 'bg-green-500 w-1.5' : 'bg-secondary w-1.5'}`} />
          ))}
        </div>
        <div className="flex gap-3">
          {isLast && answered === questions.length ? (
            <button onClick={handleSubmit} disabled={submitting}
              className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-full text-[14px] font-medium transition-opacity hover:opacity-90">
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trophy className="w-4 h-4" />}
              Submit Quiz
            </button>
          ) : (
            <button onClick={handleNext} disabled={!hasAnswered || isLast}
              className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary/90 disabled:opacity-50 text-primary-foreground rounded-full text-[14px] font-medium transition-colors">
              Next <ArrowRight className="w-4 h-4" />
            </button>
          )}
          {answered === questions.length && !isLast && (
            <button onClick={handleSubmit} disabled={submitting}
              className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-full text-[14px] font-medium transition-opacity hover:opacity-90">
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trophy className="w-4 h-4" />} Submit
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
