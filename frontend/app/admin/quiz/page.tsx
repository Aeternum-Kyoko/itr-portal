'use client';

import { useEffect, useState } from 'react';
import { quizApi } from '@/lib/api';
import { HelpCircle, Trophy, BarChart3, Clock, Loader2, Sparkles, ShieldAlert } from 'lucide-react';

interface QuizStats {
  totalAttempts: number;
  correctAttempts: number;
  accuracyRate: number;
  averageTimeSec: number;
  categoryStats: Array<{
    category: string;
    total: number;
    correct: number;
    accuracy: number;
  }>;
  difficultyStats: Array<{
    difficulty: string;
    total: number;
    correct: number;
    accuracy: number;
  }>;
}

export default function AdminQuizDashboard() {
  const [stats, setStats] = useState<QuizStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    quizApi.getStats()
      .then((res) => {
        setStats(res.data.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[80vh]">
        <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-semibold text-rose-400">Failed to load quiz statistics</h2>
        <p className="text-muted-foreground mt-2">Please verify the database seeded correctly and the API server is active.</p>
      </div>
    );
  }

  const statCards = [
    { title: 'Total Quiz Solved', value: stats.totalAttempts, icon: HelpCircle, desc: 'Answers submitted by all students' },
    { title: 'Global Accuracy', value: `${Math.round(stats.accuracyRate)}%`, icon: Trophy, desc: `${stats.correctAttempts} correct submissions` },
    { title: 'Average Answer Speed', value: `${stats.averageTimeSec}s`, icon: Clock, desc: 'Time taken per question' },
    { title: 'Tax Topics Cover', value: stats.categoryStats.length, icon: BarChart3, desc: 'Active learnable categories' }
  ];

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight gradient-text">Quiz Performance Analytics</h1>
        <p className="text-muted-foreground">Monitor student assessment accuracy and evaluate difficulty distributions across tax concepts.</p>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="glass p-6 rounded-xl border border-white/5 space-y-4 hover:border-amber-500/30 transition-all">
              <div className="flex justify-between items-start">
                <p className="text-sm text-muted-foreground">{card.title}</p>
                <div className="p-2 bg-amber-500/10 rounded-lg text-amber-400 border border-amber-500/20">
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div>
                <h3 className="text-3xl font-bold tracking-tight">{card.value}</h3>
                <p className="text-xs text-muted-foreground mt-1">{card.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Category Stats */}
        <div className="glass p-6 rounded-xl border border-white/5 space-y-6">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2 text-amber-300">
              <Sparkles className="w-5 h-5" /> Performance by Tax Topic
            </h2>
            <p className="text-xs text-muted-foreground mt-1">Accuracy breakdown per statutory section.</p>
          </div>

          <div className="space-y-4">
            {stats.categoryStats.length > 0 ? (
              stats.categoryStats.map((cat, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{cat.category}</span>
                    <span className="text-amber-400 font-semibold">{Math.round(cat.accuracy)}% Accuracy</span>
                  </div>
                  <div className="w-full bg-white/5 h-2.5 rounded-full overflow-hidden border border-white/5">
                    <div
                      className="bg-gradient-to-r from-amber-500 to-orange-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${cat.accuracy}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span>{cat.correct} Correct</span>
                    <span>{cat.total} Total Attempts</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No attempts registered yet.</p>
            )}
          </div>
        </div>

        {/* Difficulty Stats */}
        <div className="glass p-6 rounded-xl border border-white/5 space-y-6">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2 text-indigo-400">
              <ShieldAlert className="w-5 h-5 text-indigo-400" /> Performance by Difficulty
            </h2>
            <p className="text-xs text-muted-foreground mt-1">Student accuracy relative to question level.</p>
          </div>

          <div className="space-y-4">
            {stats.difficultyStats.length > 0 ? (
              stats.difficultyStats.map((diff, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium capitalize">{diff.difficulty.toLowerCase()}</span>
                    <span className="text-indigo-400 font-semibold">{Math.round(diff.accuracy)}% Accuracy</span>
                  </div>
                  <div className="w-full bg-white/5 h-2.5 rounded-full overflow-hidden border border-white/5">
                    <div
                      className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${diff.accuracy}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span>{diff.correct} Correct</span>
                    <span>{diff.total} Total Attempts</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No attempts registered yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
