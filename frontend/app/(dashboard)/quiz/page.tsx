'use client';

import { useEffect, useState } from 'react';
import { quizApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { CheckCircle, XCircle, Clock, Trophy, ArrowRight, Loader2, GraduationCap, RefreshCw } from 'lucide-react';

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

export default function QuizPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [startTime, setStartTime] = useState<Record<string, number>>({});
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [phase, setPhase] = useState<'quiz' | 'result'>('quiz');

  const loadQuestions = async () => {
    setLoading(true);
    setPhase('quiz');
    setCurrentQ(0);
    setSelected({});
    setQuizResult(null);
    try {
      const res = await quizApi.getRandom(10);
      setQuestions(res.data.data || []);
      setStartTime({ [res.data.data[0]?.id]: Date.now() });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadQuestions(); }, []);

  const handleSelect = (questionId: string, optionIndex: number) => {
    if (selected[questionId] !== undefined) return; // locked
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
    } catch (err) {
      console.error('Submit failed', err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="p-8 flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (phase === 'result' && quizResult) return (
    <div className="p-8 max-w-3xl mx-auto animate-fade-in space-y-6">
      {/* Score */}
      <div className="glass rounded-2xl p-8 border border-white/10 text-center">
        <GraduationCap className="w-16 h-16 mx-auto mb-4 text-indigo-400" />
        <h1 className="text-2xl font-bold mb-2">Quiz Complete!</h1>
        <div className="text-6xl font-bold gradient-text mb-2">{quizResult.scorePercent}%</div>
        <p className="text-muted-foreground">{quizResult.correct} out of {quizResult.total} correct</p>
        <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
          <Trophy className="w-4 h-4" /> +{quizResult.totalScore} XP earned
        </div>
      </div>

      {/* Answers Review */}
      <div className="space-y-4">
        <h3 className="font-semibold">Answer Review</h3>
        {quizResult.results.map((r, i) => (
          <div key={r.questionId} className={`glass rounded-xl p-4 border ${r.isCorrect ? 'border-green-500/30' : 'border-red-500/30'}`}>
            <div className="flex items-start gap-3 mb-3">
              {r.isCorrect ? <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" /> : <XCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />}
              <div>
                <p className="text-sm font-medium">{i + 1}. {r.question}</p>
                {!r.isCorrect && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Your answer: <span className="text-red-400">{questions.find(q => q.id === r.questionId)?.options[r.selectedAnswer]}</span>
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  Correct: <span className="text-green-400">{questions.find(q => q.id === r.questionId)?.options[r.correctAnswer]}</span>
                </p>
              </div>
            </div>
            <div className="ml-8 p-3 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
              <p className="text-xs text-muted-foreground"><span className="text-indigo-400 font-medium">Explanation:</span> {r.explanation}</p>
            </div>
          </div>
        ))}
      </div>

      <button onClick={loadQuestions} className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium transition-all">
        <RefreshCw className="w-4 h-4" /> Take Another Quiz
      </button>
    </div>
  );

  const question = questions[currentQ];
  if (!question) return null;

  const answered = Object.keys(selected).length;
  const isLast = currentQ === questions.length - 1;
  const hasAnswered = selected[question.id] !== undefined;

  return (
    <div className="p-8 max-w-3xl mx-auto animate-fade-in">
      {/* Progress */}
      <div className="flex items-center justify-between mb-2 text-sm">
        <span className="text-muted-foreground">Question {currentQ + 1} of {questions.length}</span>
        <span className="text-muted-foreground flex items-center gap-1"><Clock className="w-4 h-4" /> {answered} answered</span>
      </div>
      <div className="h-2 bg-white/10 rounded-full mb-8 overflow-hidden">
        <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all" style={{ width: `${((currentQ + 1) / questions.length) * 100}%` }} />
      </div>

      {/* Question */}
      <div className="glass rounded-2xl p-8 border border-white/10 mb-6">
        <div className="flex items-center gap-3 mb-6">
          <span className="text-xs px-2 py-1 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">{question.category}</span>
          <span className="text-xs px-2 py-1 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">{question.points} pts</span>
        </div>
        <h2 className="text-lg font-semibold mb-6">{question.question}</h2>
        <div className="space-y-3">
          {question.options.map((opt, i) => {
            const isSelected = selected[question.id] === i;
            const isAnswered = selected[question.id] !== undefined;
            return (
              <button key={i} onClick={() => handleSelect(question.id, i)}
                className={`w-full text-left px-4 py-3.5 rounded-xl border transition-all text-sm ${isSelected ? 'bg-indigo-600/20 border-indigo-500/50 text-indigo-100' : isAnswered ? 'border-white/10 text-muted-foreground cursor-not-allowed' : 'border-white/10 hover:border-indigo-500/40 hover:bg-indigo-600/10 cursor-pointer'}`}>
                <span className="font-medium mr-3 text-indigo-400">{String.fromCharCode(65 + i)}.</span>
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
            <div key={i} className={`w-2 h-2 rounded-full transition-all ${i === currentQ ? 'bg-indigo-500 w-6' : selected[questions[i]?.id] !== undefined ? 'bg-green-500' : 'bg-white/20'}`} />
          ))}
        </div>
        <div className="flex gap-3">
          {isLast && answered === questions.length ? (
            <button onClick={handleSubmit} disabled={submitting}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl text-sm font-semibold transition-all">
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trophy className="w-4 h-4" />}
              Submit Quiz
            </button>
          ) : (
            <button onClick={handleNext} disabled={!hasAnswered || isLast}
              className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-all">
              Next <ArrowRight className="w-4 h-4" />
            </button>
          )}
          {answered === questions.length && !isLast && (
            <button onClick={handleSubmit} disabled={submitting}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl text-sm font-semibold transition-all">
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trophy className="w-4 h-4" />} Submit
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
