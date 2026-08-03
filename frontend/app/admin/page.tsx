'use client';

import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/api';
import { Users, FileCheck2, Award, BookOpen, Loader2 } from 'lucide-react';
import { formatDate } from '@/lib/utils';

interface Analytics {
  totalUsers: number;
  totalAttempts: number;
  completedAttempts: number;
  completionRate: number;
  avgScore: number;
  totalArticles: number;
  totalQuestions: number;
  recentAttempts: Array<{
    id: string;
    user: { name: string };
    practiceCase: { title: string };
    totalScore: number;
    completedAt: string;
  }>;
}

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getAnalytics()
      .then((res) => {
        setAnalytics(res.data.data);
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

  if (!analytics) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-semibold text-red-400">Failed to load analytics</h2>
        <p className="text-muted-foreground mt-2">Please make sure the backend server is running and you are logged in as an admin.</p>
      </div>
    );
  }

  const statCards = [
    { title: 'Total Students', value: analytics.totalUsers, icon: Users, desc: 'Registered students' },
    { title: 'Completion Rate', value: `${analytics.completionRate}%`, icon: FileCheck2, desc: `Of ${analytics.totalAttempts} total attempts` },
    { title: 'Average Score', value: `${analytics.avgScore}/100`, icon: Award, desc: 'Across all completed cases' },
    { title: 'Content Library', value: `${analytics.totalArticles} / ${analytics.totalQuestions}`, icon: BookOpen, desc: 'Articles / Quiz questions' },
  ];

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight gradient-text">Admin Dashboard</h1>
        <p className="text-muted-foreground">Real-time platform analytics, performance metrics, and recent activities.</p>
      </div>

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

      <div className="glass p-6 rounded-xl border border-white/5 space-y-6">
        <div>
          <h2 className="text-xl font-bold">Recent Student Submissions</h2>
          <p className="text-xs text-muted-foreground">The latest practice ITR submissions by students.</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-xs text-muted-foreground">
                <th className="py-3 px-4 font-semibold uppercase tracking-wider">Student</th>
                <th className="py-3 px-4 font-semibold uppercase tracking-wider">Practice Case</th>
                <th className="py-3 px-4 font-semibold uppercase tracking-wider">Submitted On</th>
                <th className="py-3 px-4 font-semibold uppercase tracking-wider text-right">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {analytics.recentAttempts.length > 0 ? (
                analytics.recentAttempts.map((attempt) => (
                  <tr key={attempt.id} className="text-sm hover:bg-white/5 transition-colors">
                    <td className="py-3.5 px-4 font-medium">{attempt.user.name}</td>
                    <td className="py-3.5 px-4 text-muted-foreground">{attempt.practiceCase.title}</td>
                    <td className="py-3.5 px-4 text-muted-foreground">{formatDate(attempt.completedAt)}</td>
                    <td className="py-3.5 px-4 font-semibold text-right text-amber-400">
                      {attempt.totalScore ? `${Math.round(attempt.totalScore)}%` : 'N/A'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-muted-foreground text-sm">
                    No submissions found yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
