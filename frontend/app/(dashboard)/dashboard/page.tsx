'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { userApi, casesApi, leaderboardApi } from '@/lib/api';
import { formatCurrency, getScoreColor, getDifficultyColor, formatDate } from '@/lib/utils';
import Link from 'next/link';
import {
  TrendingUp, BookOpen, Trophy, Target, Award, ArrowRight, Zap,
  CheckCircle, XCircle, Calendar, BarChart3, Sparkles
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, RadialBarChart, RadialBar, AreaChart, Area
} from 'recharts';
import { WebsiteFlowTour } from '@/components/WebsiteFlowTour';

interface UserStats {
  totalAttempts: number;
  completedAttempts: number;
  avgScore: number;
  badges: Array<{ badge: { name: string; icon: string } }>;
  quizTotal: number;
  scoreHistory: Array<{ score: number; date: string }>;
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

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<UserStats | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [cases, setCases] = useState<PracticeCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [showTour, setShowTour] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [statsRes, leaderRes, casesRes] = await Promise.all([
          userApi.getStats(),
          leaderboardApi.get(5),
          casesApi.list({ limit: 3 }),
        ]);
        setStats(statsRes.data.data);
        setLeaderboard(leaderRes.data.data);
        setCases(casesRes.data.data || []);
      } catch (err) {
        console.error('Failed to load dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) return (
    <div className="p-8 flex items-center justify-center min-h-screen">
      <div className="w-10 h-10 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const scoreData = stats?.scoreHistory.map((s, i) => ({
    attempt: `#${i + 1}`,
    score: s.score,
  })) || [];

  const radialData = [{ name: 'Score', value: stats?.avgScore || 0, fill: '#6366f1' }];

  return (
    <div className="p-8 space-y-8 animate-fade-in relative">
      {/* Background Orbs */}
      <div className="glow-orb w-[500px] h-[500px] bg-indigo-600 top-[-50px] right-[-50px]" />
      <div className="glow-orb w-[400px] h-[400px] bg-purple-600 bottom-[10%] left-[10%]" />

      <WebsiteFlowTour autoOpen={showTour} key={showTour ? 'open' : 'closed'} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground flex items-center gap-2">
            Welcome back, {user?.name?.split(' ')[0]}! <span className="animate-bounce">👋</span>
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">Ready to practice Indian Income Tax filing today?</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowTour(true)}
            className="btn-real-amber px-4 py-2.5 text-xs flex items-center gap-2"
          >
            <Zap className="w-4 h-4 fill-white" />
            <span>Replay Website Tour</span>
          </button>
          <Link href="/practice" className="btn-real-primary px-5 py-2.5 text-xs flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            <span>Practice Now</span>
          </Link>
        </div>
      </div>

      {/* Website Flow Roadmap Stepper Card */}
      <div className="glass-panel rounded-3xl p-6 border border-indigo-500/40 bg-gradient-to-r from-indigo-950/30 via-purple-950/20 to-background shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md">
              <Zap className="w-4 h-4 fill-white" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-foreground">Website Guided Flow & Roadmap</h3>
              <p className="text-xs text-muted-foreground">Follow this step-by-step path to complete your Indian Income Tax learning</p>
            </div>
          </div>
          <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30 shadow-sm">
            Active Journey
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {[
            { step: '1', title: 'Account Ready', desc: 'Logged in & active', href: '#', done: true, color: 'border-emerald-500/40 bg-emerald-500/10' },
            { step: '2', title: 'Pick Scenario', desc: 'Salaried / HRA / Sec 24b', href: '/practice', done: (stats?.totalAttempts || 0) > 0, color: 'border-indigo-500/40 bg-indigo-500/10' },
            { step: '3', title: 'Tax Optimizer', desc: 'Old vs New Regime', href: '/practice', done: (stats?.totalAttempts || 0) > 0, color: 'border-purple-500/40 bg-purple-500/10' },
            { step: '4', title: 'Get PDF Report', desc: 'Instant accuracy score', href: '/reports', done: (stats?.completedAttempts || 0) > 0, color: 'border-amber-500/40 bg-amber-500/10' },
            { step: '5', title: 'Quizzes & XP', desc: 'Maintain daily streak', href: '/quiz', done: (stats?.quizTotal || 0) > 0, color: 'border-pink-500/40 bg-pink-500/10' },
          ].map((item, idx) => (
            <Link
              key={idx}
              href={item.href}
              className={`p-3.5 rounded-2xl border ${item.color} transition-all hover:scale-[1.03] block relative glass-hover`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/50 text-muted-foreground">STEP {item.step}</span>
                {item.done ? (
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                ) : (
                  <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />
                )}
              </div>
              <div className="font-bold text-xs text-foreground truncate">{item.title}</div>
              <div className="text-[11px] text-muted-foreground mt-0.5 truncate">{item.desc}</div>
            </Link>
          ))}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {[
          { icon: <Target className="w-5 h-5" />, label: 'Cases Attempted', value: stats?.totalAttempts || 0, sub: `${stats?.completedAttempts || 0} completed`, color: 'from-indigo-600 to-blue-600' },
          { icon: <BarChart3 className="w-5 h-5" />, label: 'Average Score', value: `${stats?.avgScore || 0}%`, sub: 'across all attempts', color: 'from-purple-600 to-pink-600' },
          { icon: <Zap className="w-5 h-5" />, label: 'Total XP', value: user?.xp?.toLocaleString() || 0, sub: `Level ${user?.level}`, color: 'from-amber-600 to-orange-600' },
          { icon: <Award className="w-5 h-5" />, label: 'Badges Earned', value: stats?.badges?.length || 0, sub: 'achievements unlocked', color: 'from-green-600 to-emerald-600' },
        ].map((stat, i) => (
          <div key={i} className="glass-card rounded-3xl p-6 border border-white/15 glass-hover">
            <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-white mb-4 shadow-lg`}>
              {stat.icon}
            </div>
            <div className="text-3xl font-extrabold mb-1 tracking-tight">{stat.value}</div>
            <div className="text-xs font-semibold text-muted-foreground">{stat.label}</div>
            <div className="text-xs text-indigo-400 mt-1 font-medium">{stat.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Score Trend Chart */}
        <div className="lg:col-span-2 glass-card rounded-3xl p-7 border border-white/15 shadow-xl">
          <h3 className="font-bold text-base mb-6 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-400" /> Score Trend & Performance Analytics
          </h3>
          {scoreData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={scoreData}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="attempt" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '12px' }} />
                <Area type="monotone" dataKey="score" stroke="#6366f1" fill="url(#scoreGrad)" strokeWidth={3} dot={{ fill: '#818cf8', r: 5 }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[220px] flex items-center justify-center text-muted-foreground text-sm glass rounded-2xl border border-white/5">
              Complete a practice case to see your score trend & analytics
            </div>
          )}
        </div>

        {/* Overall Accuracy Radial */}
        <div className="glass-card rounded-3xl p-7 border border-white/15 flex flex-col items-center justify-center shadow-xl">
          <h3 className="font-bold text-base mb-6">Overall Accuracy</h3>
          <div className="relative w-40 h-40">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart cx="50%" cy="50%" innerRadius="70%" outerRadius="95%" data={radialData} startAngle={90} endAngle={-270}>
                <RadialBar dataKey="value" cornerRadius={10} background={{ fill: 'rgba(255,255,255,0.05)' }} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-black gradient-text">{stats?.avgScore || 0}%</span>
              <span className="text-xs text-muted-foreground font-semibold mt-1">Accuracy</span>
            </div>
          </div>
          <div className="mt-6 text-sm font-semibold text-muted-foreground text-center">
            {(stats?.avgScore || 0) >= 80 ? '🏆 Excellent Tax Filing Mastery!' : (stats?.avgScore || 0) >= 60 ? '📈 Solid Progress, Keep Improving!' : '💪 Practice Makes Perfect!'}
          </div>
        </div>
      </div>

      {/* Bottom Row: Cases + Leaderboard + Badges */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Practice Cases Preview */}
        <div className="glass-card rounded-3xl p-6 border border-white/15 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-base">Practice Cases</h3>
            <Link href="/practice" className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {cases.map((c) => (
              <Link key={c.id} href={`/practice/${c.id}`}
                className="block p-3.5 rounded-2xl glass hover:bg-white/10 border border-white/10 hover:border-indigo-500/40 transition-all glass-hover">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold truncate text-foreground">{c.title}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className={`text-xs px-2.5 py-0.5 rounded-full border font-semibold ${getDifficultyColor(c.difficulty)}`}>{c.difficulty}</span>
                      <span className="text-xs font-bold text-amber-400 flex items-center gap-1"><Zap className="w-3.5 h-3.5 fill-amber-400" />{c.points} XP</span>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-1" />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Leaderboard Preview */}
        <div className="glass-card rounded-3xl p-6 border border-white/15 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-base flex items-center gap-2"><Trophy className="w-4.5 h-4.5 text-amber-400" />Leaderboard</h3>
            <Link href="/leaderboard" className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
              Full <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {leaderboard.map((entry) => (
              <div key={entry.id} className={`flex items-center gap-3 p-3 rounded-2xl ${entry.id === user?.id ? 'glass-glow-indigo bg-indigo-600/20 border border-indigo-500/40' : 'glass border-white/5'}`}>
                <span className={`text-sm font-black w-6 text-center ${entry.rank === 1 ? 'text-amber-400' : entry.rank === 2 ? 'text-slate-300' : entry.rank === 3 ? 'text-amber-600' : 'text-muted-foreground'}`}>
                  {entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : `#${entry.rank}`}
                </span>
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xs text-white font-extrabold shadow-md">
                  {entry.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold truncate text-foreground">{entry.id === user?.id ? 'You' : entry.name}</p>
                  <p className="text-[11px] text-muted-foreground font-medium">Lv.{entry.level}</p>
                </div>
                <span className="text-xs font-extrabold text-indigo-300 font-mono">{entry.xp.toLocaleString()} XP</span>
              </div>
            ))}
          </div>
        </div>

        {/* Badges Earned */}
        <div className="glass-card rounded-3xl p-6 border border-white/15 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-base">Badges Earned</h3>
            <Link href="/profile" className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
              Profile <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {stats?.badges && stats.badges.length > 0 ? (
            <div className="grid grid-cols-3 gap-3">
              {stats.badges.slice(0, 6).map((ub, i) => (
                <div key={i} className="flex flex-col items-center glass rounded-2xl p-3 border border-white/15 text-center glass-hover">
                  <span className="text-3xl mb-1.5">{ub.badge.icon}</span>
                  <span className="text-xs font-semibold text-muted-foreground leading-tight">{ub.badge.name}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-36 text-center glass rounded-2xl border border-white/5 p-4">
              <Award className="w-8 h-8 text-muted-foreground mb-2" />
              <p className="text-xs text-muted-foreground font-medium">Complete practice cases to unlock badges!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
