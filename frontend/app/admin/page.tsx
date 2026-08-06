'use client';

import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/api';
import { Loader2 } from 'lucide-react';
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
        <Loader2 className="w-8 h-8 text-muted-foreground animate-spin" />
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-[17px] font-semibold text-red-400">Failed to load analytics</h2>
        <p className="text-muted-foreground mt-2 text-[14px]">Please make sure the backend server is running and you are logged in as an admin.</p>
      </div>
    );
  }

  const statCards = [
    { title: 'Total Students', value: analytics.totalUsers, desc: 'Registered students' },
    { title: 'Completion Rate', value: `${analytics.completionRate}%`, desc: `Of ${analytics.totalAttempts} total attempts` },
    { title: 'Average Score', value: `${analytics.avgScore}/100`, desc: 'Across all completed cases' },
    { title: 'Content Library', value: `${analytics.totalArticles} / ${analytics.totalQuestions}`, desc: 'Articles / Quiz questions' },
  ];

  return (
    <div className="p-6 lg:p-12 space-y-8 page-fade">
      <div>
        <h1 className="text-4xl font-semibold tracking-tight text-foreground">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-1 text-[14px]">Real-time platform analytics, performance metrics, and recent activities.</p>
      </div>

      <div className="glass-card rounded-2xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-border overflow-hidden">
        {statCards.map((card, idx) => (
          <div key={idx} className="p-6">
            <p className="text-[12px] text-muted-foreground">{card.title}</p>
            <h3 className="text-2xl font-semibold tabular-nums text-foreground mt-2">{card.value}</h3>
            <p className="text-[11px] text-muted-foreground mt-1">{card.desc}</p>
          </div>
        ))}
      </div>

      <div className="glass-card rounded-2xl p-6 space-y-6">
        <div>
          <h2 className="text-[17px] font-semibold text-foreground">Recent Student Submissions</h2>
          <p className="text-[12px] text-muted-foreground">The latest practice ITR submissions by students.</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border text-[11px] text-muted-foreground">
                <th className="py-3 px-4 font-medium uppercase tracking-wider">Student</th>
                <th className="py-3 px-4 font-medium uppercase tracking-wider">Practice Case</th>
                <th className="py-3 px-4 font-medium uppercase tracking-wider">Submitted On</th>
                <th className="py-3 px-4 font-medium uppercase tracking-wider text-right">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {analytics.recentAttempts.length > 0 ? (
                analytics.recentAttempts.map((attempt) => (
                  <tr key={attempt.id} className="text-[13px] hover:bg-accent/50 transition-colors">
                    <td className="py-3.5 px-4 font-medium text-foreground">{attempt.user.name}</td>
                    <td className="py-3.5 px-4 text-muted-foreground">{attempt.practiceCase.title}</td>
                    <td className="py-3.5 px-4 text-muted-foreground">{formatDate(attempt.completedAt)}</td>
                    <td className="py-3.5 px-4 font-medium text-right tabular-nums text-foreground">
                      {attempt.totalScore ? `${Math.round(attempt.totalScore)}%` : 'N/A'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-muted-foreground text-[13px]">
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
