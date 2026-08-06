'use client';

import { useEffect, useState } from 'react';
import { challengeApi } from '@/lib/api';
import Link from 'next/link';
import { Trophy, Zap, Users, Clock, Target, Flame, ArrowRight, Loader2, CheckCircle, Calendar } from 'lucide-react';
import { formatDate, getDifficultyColor } from '@/lib/utils';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

interface TodayChallenge {
  id: string;
  type: string;
  title: string;
  description: string;
  xpReward: number;
  difficulty: string;
  participants: number;
  avgScore: number | null;
  attempts: Array<{ userId: string; score: number }>;
}

interface HistoryItem {
  id: string;
  type: string;
  title: string;
  description: string;
  xpReward: number;
  difficulty: string;
  participants: number;
  avgScore: number | null;
  date: string;
}

interface MyAttempt {
  id: string;
  score: number;
  timeTakenSec: number | null;
  completedAt: string;
  challenge: {
    id: string;
    title: string;
    type: string;
    xpReward: number;
    difficulty: string;
  };
}

const CHALLENGE_ICONS: Record<string, typeof Trophy> = {
  ITR_SPEED: Target,
  GST_MARATHON: Trophy,
  DEDUCTION_DETECTIVE: CheckCircle,
  QUIZ_SPRINT: Zap,
  NOTICE_NINJA: Flame,
  MIXED: Calendar,
};

const CHALLENGE_ROUTES: Record<string, string> = {
  ITR_SPEED: '/practice',
  GST_MARATHON: '/practice',
  DEDUCTION_DETECTIVE: '/practice',
  QUIZ_SPRINT: '/quiz',
  NOTICE_NINJA: '/simulation',
  CASE_STUDY_MASTER: '/simulation',
  MIXED: '/practice',
};

export default function ChallengesPage() {
  const [today, setToday] = useState<TodayChallenge | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [myAttempts, setMyAttempts] = useState<MyAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('today');

  useEffect(() => {
    const load = async () => {
      try {
        const [todayRes, histRes, myRes] = await Promise.all([
          challengeApi.getToday(),
          challengeApi.getHistory(10).catch(() => ({ data: { data: [] } })),
          challengeApi.myHistory().catch(() => ({ data: { data: [] } })),
        ]);
        setToday(todayRes.data.data);
        setHistory(histRes.data.data || []);
        setMyAttempts(myRes.data.data || []);
      } catch (err) {
        console.error('Failed to load challenges', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return (
    <div className="p-8 flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-2 border-muted-foreground/30 border-t-foreground rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="p-6 lg:p-12 max-w-4xl page-fade">
      <div className="mb-10">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground">Daily Challenges</h1>
        <p className="text-muted-foreground mt-1 text-[14px]">Compete daily, earn XP, and climb the leaderboard</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="today">Today's Challenge</TabsTrigger>
          <TabsTrigger value="history">Past Challenges</TabsTrigger>
          <TabsTrigger value="mine">My Attempts</TabsTrigger>
        </TabsList>

        {/* Today's Challenge */}
        <TabsContent value="today" className="mt-4 space-y-4">
          {today ? (
            <>
              <div className="glass-card rounded-2xl p-8">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      {(() => {
                        const Icon = CHALLENGE_ICONS[today.type] || Trophy;
                        return <Icon className="w-5 h-5 text-muted-foreground" />;
                      })()}
                      <h2 className="text-[17px] font-semibold text-foreground">{today.title}</h2>
                    </div>
                    <p className="text-[13px] text-muted-foreground">{today.description}</p>
                  </div>
                  <span className={`text-[11px] px-2.5 py-1 rounded-full border ${getDifficultyColor(today.difficulty)}`}>
                    {today.difficulty}
                  </span>
                </div>

                <div className="glass-card rounded-xl grid grid-cols-3 divide-x divide-border overflow-hidden mb-6">
                  <div className="p-4 text-center">
                    <div className="text-lg font-semibold tabular-nums text-foreground">{today.xpReward}</div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">XP Reward</div>
                  </div>
                  <div className="p-4 text-center">
                    <div className="text-lg font-semibold tabular-nums text-foreground">{today.participants}</div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">Participants</div>
                  </div>
                  <div className="p-4 text-center">
                    <div className="text-lg font-semibold tabular-nums text-foreground">{today.avgScore ? `${today.avgScore}%` : '—'}</div>
                    <div className="text-[11px] text-muted-foreground mt-0.5">Avg Score</div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Link href={CHALLENGE_ROUTES[today.type] || '/practice'} className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-full text-[14px] font-medium transition-opacity hover:opacity-90">
                    Start Challenge <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link href={`/challenges/${today.id}/leaderboard`} className="flex items-center gap-2 px-5 py-2.5 border border-border hover:border-primary/40 rounded-full text-[14px] font-medium transition-colors">
                    Leaderboard
                  </Link>
                </div>
              </div>

              {/* Streak Tracker */}
              <div className="glass-card rounded-2xl p-6">
                <h3 className="text-[15px] font-semibold text-foreground mb-4">Streak Tracker</h3>
                <div className="flex items-center gap-2">
                  {Array.from({ length: 7 }).map((_, i) => {
                    const day = new Date();
                    day.setDate(day.getDate() - (6 - i));
                    const completed = myAttempts.some(a => {
                      const attemptDate = new Date(a.completedAt);
                      return attemptDate.toDateString() === day.toDateString();
                    });
                    return (
                      <div key={i} className="flex-1 text-center">
                        <div className={`w-full aspect-square rounded-lg border flex items-center justify-center ${completed ? 'bg-primary/15 border-primary/30' : 'border-border bg-secondary/50'}`}>
                          {completed && <Flame className="w-4 h-4 text-orange-400" />}
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-1">{['S', 'M', 'T', 'W', 'T', 'F', 'S'][day.getDay()]}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="glass-card rounded-2xl p-12 text-center">
              <Trophy className="w-8 h-8 mx-auto mb-3 text-muted-foreground" />
              <p className="text-[13px] text-muted-foreground">No challenge available today. Check back later.</p>
            </div>
          )}
        </TabsContent>

        {/* History */}
        <TabsContent value="history" className="mt-4 space-y-3">
          {history.length === 0 ? (
            <div className="glass-card rounded-2xl p-12 text-center">
              <Calendar className="w-8 h-8 mx-auto mb-3 text-muted-foreground" />
              <p className="text-[13px] text-muted-foreground">No past challenges yet</p>
            </div>
          ) : (
            history.map(ch => {
              const Icon = CHALLENGE_ICONS[ch.type] || Trophy;
              return (
                <div key={ch.id} className="glass-card rounded-xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-secondary border border-border flex items-center justify-center">
                      <Icon className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-[14px] font-medium text-foreground">{ch.title}</p>
                      <p className="text-[12px] text-muted-foreground">{formatDate(ch.date)} · {ch.participants} participants</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[12px] text-muted-foreground flex items-center gap-1 tabular-nums"><Zap className="w-3 h-3" />{ch.xpReward}</span>
                    {ch.avgScore && <span className="text-[12px] text-muted-foreground tabular-nums">Avg: {ch.avgScore}%</span>}
                  </div>
                </div>
              );
            })
          )}
        </TabsContent>

        {/* My Attempts */}
        <TabsContent value="mine" className="mt-4 space-y-3">
          {myAttempts.length === 0 ? (
            <div className="glass-card rounded-2xl p-12 text-center">
              <Target className="w-8 h-8 mx-auto mb-3 text-muted-foreground" />
              <p className="text-[13px] text-muted-foreground">You haven't attempted any challenges yet</p>
            </div>
          ) : (
            myAttempts.map(a => (
              <div key={a.id} className="glass-card rounded-xl p-4 flex items-center justify-between">
                <div>
                  <p className="text-[14px] font-medium text-foreground">{a.challenge.title}</p>
                  <p className="text-[12px] text-muted-foreground">{formatDate(a.completedAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  {a.timeTakenSec && <span className="text-[12px] text-muted-foreground flex items-center gap-1 tabular-nums"><Clock className="w-3 h-3" />{Math.floor(a.timeTakenSec / 60)}m {a.timeTakenSec % 60}s</span>}
                  <span className={`text-[16px] font-semibold tabular-nums ${a.score >= 80 ? 'text-green-500' : a.score >= 60 ? 'text-amber-500' : 'text-red-500'}`}>{a.score}%</span>
                </div>
              </div>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
