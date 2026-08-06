'use client';

import { useEffect, useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useAuthStore } from '@/store/authStore';
import { userApi, casesApi, leaderboardApi, attemptsApi } from '@/lib/api';
import { formatCurrency, getScoreColor, getDifficultyColor, formatDate } from '@/lib/utils';
import Link from 'next/link';
import {
  TrendingUp, BookOpen, Trophy, Target, Award, ArrowRight, Zap,
  CheckCircle, XCircle, Calendar, BarChart3, Sparkles, Briefcase
} from 'lucide-react';
import {
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, RadialBarChart, RadialBar, AreaChart, Area
} from 'recharts';
import { CountUp } from '@/components/CountUp';
import { ActivityHeatmap } from '@/components/ActivityHeatmap';

// Lazy load heavy AI component (reduces initial JS bundle by ~40%)
const AIInsightsDashboard = dynamic(() =>
  import('@/components/AIInsightsDashboard').then(m => m.AIInsightsDashboard),
  { loading: () => <div className="glass-card rounded-2xl p-6 animate-pulse h-64" />, ssr: false }
);

interface UserStats {
  totalAttempts: number;
  completedAttempts: number;
  avgScore: number;
  badges: Array<{ badge: { name: string; icon: string } }>;
  quizTotal: number;
  scoreHistory: Array<{ score: number; date: string }>;
  totalCaseStudyAttempts?: number;
  completedCaseStudies?: number;
  caseStudyAvgScore?: number;
}

interface LeaderboardEntry {
  id: string;
  name: string;
  xp: number;
  level: number;
  rank: number;
}

interface PracticeCase {
  id: string;
  title: string;
  difficulty: string;
  points: number;
  tags: string[];
}

interface InProgressAttempt {
  id: string;
  status: string;
  createdAt: string;
  practiceCase?: { id: string; title: string; difficulty: string };
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<UserStats | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [cases, setCases] = useState<PracticeCase[]>([]);
  const [inProgress, setInProgress] = useState<InProgressAttempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [statsRes, leaderRes, casesRes, attemptsRes] = await Promise.all([
          userApi.getStats(),
          leaderboardApi.get(5),
          casesApi.list({ limit: 3 }),
          attemptsApi.myAttempts(1, 5).catch(() => ({ data: { data: [] } })),
        ]);
        setStats(statsRes.data.data);
        setLeaderboard(leaderRes.data.data);
        setCases(casesRes.data.data || []);
        const allAttempts = attemptsRes.data.data?.attempts || attemptsRes.data.data || [];
        setInProgress(allAttempts.filter((a: any) => a.status === 'IN_PROGRESS' || a.status === 'STARTED'));
      } catch (err) {
        console.error('Failed to load dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const activityData = useMemo(() => {
    const map = new Map<string, number>();
    (stats?.scoreHistory || []).forEach((s) => {
      const date = s.date.split('T')[0];
      map.set(date, (map.get(date) || 0) + 1);
    });
    (inProgress || []).forEach((a) => {
      const date = a.createdAt.split('T')[0];
      map.set(date, (map.get(date) || 0) + 1);
    });
    return Array.from(map.entries()).map(([date, count]) => ({ date, count }));
  }, [stats, inProgress]);

  if (loading) return (
    <div className="p-8 flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-2 border-muted-foreground/30 border-t-foreground rounded-full animate-spin" />
    </div>
  );

  const scoreData = stats?.scoreHistory.map((s, i) => ({
    attempt: `#${i + 1}`,
    score: s.score,
  })) || [];

  const radialData = [{ name: 'Score', value: stats?.avgScore || 0, fill: 'hsl(211, 100%, 50%)' }];

  return (
    <div className="p-6 lg:p-12 max-w-7xl mx-auto space-y-12 page-fade">
      {/* Header — iOS large title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[13px] font-medium text-muted-foreground mb-1">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <h1 className="text-4xl font-semibold tracking-tight text-foreground">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
        </div>

        <Link href="/practice" className="btn-real-primary px-6 py-2.5 text-[13px] inline-flex items-center gap-2 self-start sm:self-auto">
          <span>Practice Now</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Guided flow — quiet numbered checklist */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b flex items-center justify-between">
          <h3 className="text-[15px] font-semibold text-foreground">Your learning journey</h3>
          <span className="text-[12px] text-muted-foreground">5 steps</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-border">
          {[
            { step: '01', title: 'Account Ready', desc: 'Logged in & active', href: '#', done: true },
            { step: '02', title: 'Pick Scenario', desc: 'Salaried / HRA / Sec 24b', href: '/practice', done: (stats?.totalAttempts || 0) > 0 },
            { step: '03', title: 'Tax Optimizer', desc: 'Old vs New Regime', href: '/practice', done: (stats?.totalAttempts || 0) > 0 },
            { step: '04', title: 'Get PDF Report', desc: 'Instant accuracy score', href: '/reports', done: (stats?.completedAttempts || 0) > 0 },
            { step: '05', title: 'Quizzes & XP', desc: 'Maintain daily streak', href: '/quiz', done: (stats?.quizTotal || 0) > 0 },
          ].map((item, idx) => (
            <Link
              key={idx}
              href={item.href}
              className="p-5 hover:bg-accent/60 transition-colors block group"
            >
              <div className="flex items-center justify-between mb-3">
                <span className={`text-[11px] font-medium tabular-nums ${item.done ? 'text-primary' : 'text-muted-foreground'}`}>{item.step}</span>
                {item.done ? (
                  <CheckCircle className="w-4 h-4 text-primary" />
                ) : (
                  <ArrowRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                )}
              </div>
              <div className="text-[13px] font-medium text-foreground">{item.title}</div>
              <div className="text-[12px] text-muted-foreground mt-0.5">{item.desc}</div>
            </Link>
          ))}
        </div>
      </div>

      {/* Continue Learning & Weekly Goal */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Continue Learning */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-6">
          <h3 className="text-[15px] font-semibold text-foreground mb-4">Continue Learning</h3>
          {inProgress.length > 0 ? (
            <div className="space-y-2">
              {inProgress.map((a) => (
                <Link key={a.id} href={`/practice/${a.practiceCase?.id || ''}`}
                  className="flex items-center justify-between p-3.5 rounded-xl border border-border hover:bg-accent/60 transition-colors group">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-primary/12 flex items-center justify-center">
                      <BookOpen className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium truncate text-foreground">{a.practiceCase?.title || 'Practice Case'}</p>
                      <p className="text-[12px] text-muted-foreground">Started {formatDate(a.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-secondary text-muted-foreground font-medium">
                      In progress
                    </span>
                    <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-32 text-center rounded-xl border border-dashed border-border">
              <CheckCircle className="w-6 h-6 text-muted-foreground mb-2" />
              <p className="text-[12px] text-muted-foreground">All caught up. Start a new case to continue learning.</p>
            </div>
          )}
        </div>

        {/* Weekly Goal Tracker */}
        <div className="glass-card rounded-2xl p-6 flex flex-col">
          <h3 className="text-[15px] font-semibold text-foreground mb-4">Weekly Goal</h3>
          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="relative w-32 h-32 mb-4">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart cx="50%" cy="50%" innerRadius="78%" outerRadius="96%" data={[{ name: 'Goal', value: Math.min(100, ((stats?.completedAttempts || 0) % 5) * 20), fill: 'hsl(211, 100%, 50%)' }]} startAngle={90} endAngle={-270}>
                  <RadialBar dataKey="value" cornerRadius={10} background={{ fill: 'hsl(0, 0%, 100%, 0.06)' }} />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-semibold tabular-nums text-foreground">{(stats?.completedAttempts || 0) % 5}<span className="text-muted-foreground">/5</span></span>
                <span className="text-[11px] text-muted-foreground">this week</span>
              </div>
            </div>
            <p className="text-[12px] text-center text-muted-foreground">
              {(stats?.completedAttempts || 0) % 5 >= 5 ? 'Goal achieved' : `${5 - ((stats?.completedAttempts || 0) % 5)} more to reach your weekly goal`}
            </p>
          </div>
        </div>
      </div>

      {/* Stats — single surface, hairline dividers, big light numerals */}
      <div className="glass-card rounded-2xl grid grid-cols-2 lg:grid-cols-5 divide-y lg:divide-y-0 divide-x divide-border overflow-hidden">
        {[
          { icon: <Target className="w-4 h-4" />, label: 'Cases Attempted', value: stats?.totalAttempts || 0, sub: `${stats?.completedAttempts || 0} completed` },
          { icon: <BarChart3 className="w-4 h-4" />, label: 'Average Score', value: `${stats?.avgScore || 0}%`, sub: 'across all attempts' },
          { icon: <Briefcase className="w-4 h-4" />, label: 'Case Studies', value: stats?.completedCaseStudies || 0, sub: `${stats?.caseStudyAvgScore || 0}% avg score` },
          { icon: <Zap className="w-4 h-4" />, label: 'Total XP', value: user?.xp?.toLocaleString() || 0, sub: `Level ${user?.level}` },
          { icon: <Award className="w-4 h-4" />, label: 'Badges', value: stats?.badges?.length || 0, sub: 'achievements' },
        ].map((stat, i) => (
          <div key={i} className="p-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-4">
              {stat.icon}
              <span className="text-[12px] font-medium">{stat.label}</span>
            </div>
            <div className="text-3xl font-semibold tracking-tight tabular-nums text-foreground mb-1">
              {typeof stat.value === 'number' ? (
                <CountUp end={stat.value} />
              ) : (
                <CountUp end={parseInt(String(stat.value)) || 0} suffix={String(stat.value).replace(/\d/g, '')} />
              )}
            </div>
            <div className="text-[12px] text-muted-foreground">{stat.sub}</div>
          </div>
        ))}
      </div>

      {/* Activity Heatmap */}
      <ActivityHeatmap data={activityData} />

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Score Trend Chart */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-6">
          <h3 className="text-[15px] font-semibold text-foreground mb-6">Score Trend</h3>
          {scoreData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={scoreData}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(211, 100%, 50%)" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="hsl(211, 100%, 50%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(0, 0%, 100%, 0.06)" vertical={false} />
                <XAxis dataKey="attempt" tick={{ fill: 'hsl(0, 0%, 58%)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: 'hsl(0, 0%, 58%)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(0, 0%, 8%)', border: '1px solid hsl(0, 0%, 15%)', borderRadius: '12px', fontSize: '12px' }} />
                <Area type="monotone" dataKey="score" stroke="hsl(211, 100%, 50%)" fill="url(#scoreGrad)" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: 'hsl(211, 100%, 50%)' }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[280px] flex items-center justify-center text-muted-foreground text-[13px] rounded-xl border border-dashed border-border">
              Complete a practice case to see your score trend
            </div>
          )}
        </div>

        {/* Overall Accuracy Radial */}
        <div className="glass-card rounded-2xl p-6 flex flex-col items-center justify-center">
          <h3 className="text-[15px] font-semibold text-foreground mb-6">Overall Accuracy</h3>
          <div className="relative w-44 h-44">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart cx="50%" cy="50%" innerRadius="80%" outerRadius="96%" data={radialData} startAngle={90} endAngle={-270}>
                <RadialBar dataKey="value" cornerRadius={10} background={{ fill: 'hsl(0, 0%, 100%, 0.06)' }} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-semibold tabular-nums text-foreground">{stats?.avgScore || 0}%</span>
              <span className="text-[11px] text-muted-foreground mt-1">accuracy</span>
            </div>
          </div>
          <div className="mt-6 text-[12px] text-muted-foreground text-center">
            {(stats?.avgScore || 0) >= 80 ? 'Excellent tax filing mastery' : (stats?.avgScore || 0) >= 60 ? 'Solid progress, keep improving' : 'Practice makes perfect'}
          </div>
        </div>
      </div>

      {/* AI Insights Dashboard */}
      <AIInsightsDashboard />

      {/* Bottom Row: Cases + Leaderboard + Badges */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Practice Cases Preview */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[15px] font-semibold text-foreground">Practice Cases</h3>
            <Link href="/practice" className="text-[12px] font-medium text-primary hover:underline underline-offset-2">
              View all
            </Link>
          </div>
          <div className="space-y-2">
            {cases.map((c) => (
              <Link key={c.id} href={`/practice/${c.id}`}
                className="block p-3.5 rounded-xl border border-border hover:bg-accent/60 transition-colors group">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium truncate text-foreground">{c.title}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className={`text-[11px] px-2 py-0.5 rounded-full border font-medium ${getDifficultyColor(c.difficulty)}`}>{c.difficulty}</span>
                      <span className="text-[11px] text-muted-foreground">{c.points} XP</span>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Leaderboard Preview — Apple Music charts style */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[15px] font-semibold text-foreground">Leaderboard</h3>
            <Link href="/leaderboard" className="text-[12px] font-medium text-primary hover:underline underline-offset-2">
              See all
            </Link>
          </div>
          <div className="divide-y divide-border">
            {leaderboard.map((entry) => (
              <div key={entry.id} className={`flex items-center gap-3 py-3 first:pt-0 last:pb-0 ${entry.id === user?.id ? 'opacity-100' : ''}`}>
                <span className="text-[15px] font-semibold tabular-nums w-6 text-center text-muted-foreground">
                  {entry.rank}
                </span>
                <div className="w-8 h-8 rounded-full bg-secondary border border-border flex items-center justify-center text-[12px] text-foreground font-medium">
                  {entry.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium truncate text-foreground">
                    {entry.id === user?.id ? 'You' : entry.name}
                    {entry.id === user?.id && <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full bg-primary/15 text-primary font-medium">you</span>}
                  </p>
                  <p className="text-[11px] text-muted-foreground">Level {entry.level}</p>
                </div>
                <span className="text-[12px] font-medium tabular-nums text-muted-foreground">{entry.xp.toLocaleString()} XP</span>
              </div>
            ))}
          </div>
        </div>

        {/* Badges Earned */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[15px] font-semibold text-foreground">Badges</h3>
            <Link href="/profile" className="text-[12px] font-medium text-primary hover:underline underline-offset-2">
              Profile
            </Link>
          </div>
          {stats?.badges && stats.badges.length > 0 ? (
            <div className="grid grid-cols-3 gap-2">
              {stats.badges.slice(0, 6).map((ub, i) => (
                <div key={i} className="flex flex-col items-center rounded-xl border border-border p-3 text-center hover:bg-accent/60 transition-colors">
                  <span className="text-2xl mb-1.5">{ub.badge.icon}</span>
                  <span className="text-[11px] text-muted-foreground leading-tight">{ub.badge.name}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-36 text-center rounded-xl border border-dashed border-border p-4">
              <Award className="w-6 h-6 text-muted-foreground mb-2" />
              <p className="text-[12px] text-muted-foreground">Complete practice cases to unlock badges</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
