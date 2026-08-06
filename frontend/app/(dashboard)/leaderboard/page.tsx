'use client';

import { useEffect, useState } from 'react';
import { leaderboardApi, gamificationApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Trophy, Zap, Medal, Flame, Crown } from 'lucide-react';
import { getLevelTitle } from '@/lib/utils';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

interface LeaderboardEntry {
  id: string;
  name: string;
  xp: number;
  level: number;
  streak: number;
  rank: number;
  avatarUrl?: string;
  tier?: { tier: string; icon: string; color: string };
}

interface TierInfo {
  currentTier: { tier: string; minXp: number; color: string; icon: string };
  nextTier: { tier: string; minXp: number; color: string; icon: string } | null;
  progress: number;
  xp: number;
  level: number;
  streak: number;
}

interface SeasonEntry {
  rank: number;
  userId: string;
  name: string;
  avatarUrl: string | null;
  level: number;
  seasonXP: number;
  tier: { tier: string; icon: string; color: string };
}

interface StreakDay {
  date: string;
  active: boolean;
}

export default function LeaderboardPage() {
  const { user } = useAuthStore();
  const [leaders, setLeaders] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('global');
  const [tierInfo, setTierInfo] = useState<TierInfo | null>(null);
  const [seasonEntries, setSeasonEntries] = useState<SeasonEntry[]>([]);
  const [streakCalendar, setStreakCalendar] = useState<StreakDay[]>([]);
  const [season, setSeason] = useState<any>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const lbRes = await leaderboardApi.get(50);
        setLeaders(lbRes.data.data || []);

        const [tierRes, streakRes, seasonRes] = await Promise.all([
          gamificationApi.getMyTier().catch(() => ({ data: { data: null } })),
          gamificationApi.getStreakCalendar(30).catch(() => ({ data: { data: [] } })),
          gamificationApi.getActiveSeason().catch(() => ({ data: { data: null } })),
        ]);

        setTierInfo(tierRes.data.data);
        setStreakCalendar(streakRes.data.data || []);
        setSeason(seasonRes.data.data);

        if (seasonRes.data.data?.id) {
          const seasonRankRes = await gamificationApi.getSeasonRankings(seasonRes.data.data.id).catch(() => ({ data: { data: [] } }));
          setSeasonEntries(seasonRankRes.data.data || []);
        }
      } catch (err) {
        console.error('Failed to load leaderboard', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const top3 = leaders.slice(0, 3);
  const rest = leaders.slice(3);
  const userRank = leaders.findIndex(l => l.id === user?.id) + 1;

  return (
    <div className="p-6 lg:p-12 max-w-5xl page-fade">
      <div className="mb-10">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground">Leaderboard</h1>
        <p className="text-muted-foreground mt-1 text-[14px]">Compete with top tax practitioners</p>
      </div>

      {/* Rank Tier Card */}
      {tierInfo && (
        <div className="glass-card rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-6">
            <div className="text-4xl">{tierInfo.currentTier.icon}</div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-[15px] font-semibold text-foreground">
                  {tierInfo.currentTier.tier} Tier
                </h3>
                <span className="text-[13px] text-muted-foreground">Level {tierInfo.level} · {tierInfo.xp.toLocaleString()} XP</span>
              </div>
              {tierInfo.nextTier ? (
                <>
                  <div className="h-1.5 bg-secondary rounded-full overflow-hidden mb-1.5">
                    <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${tierInfo.progress}%` }} />
                  </div>
                  <p className="text-[12px] text-muted-foreground">{tierInfo.progress}% to {tierInfo.nextTier.tier}</p>
                </>
              ) : (
                <p className="text-[12px] text-muted-foreground">Maximum tier reached</p>
              )}
            </div>
            {tierInfo.streak > 0 && (
              <div className="text-center">
                <Flame className="w-6 h-6 text-orange-400 mx-auto mb-1" />
                <p className="text-lg font-semibold tabular-nums text-foreground">{tierInfo.streak}</p>
                <p className="text-[11px] text-muted-foreground">day streak</p>
              </div>
            )}
          </div>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="global">Global</TabsTrigger>
          <TabsTrigger value="season">Season</TabsTrigger>
          <TabsTrigger value="streak">Streak Calendar</TabsTrigger>
        </TabsList>

        {/* Global Leaderboard */}
        <TabsContent value="global" className="mt-4">
          {loading ? (
            <div className="space-y-2">
              {[1,2,3,4,5].map(i => <div key={i} className="glass-card rounded-xl h-16 animate-pulse" />)}
            </div>
          ) : (
            <>
              {/* Top 3 — quiet podium, no emoji medals */}
              {top3.length >= 3 && (
                <div className="flex items-end justify-center gap-6 mb-10">
                  {[top3[1], top3[0], top3[2]].map((entry, i) => {
                    const rank = i === 1 ? 1 : i === 0 ? 2 : 3;
                    const heights = [24, 32, 20];
                    return (
                      <div key={entry.id} className={`flex flex-col items-center ${rank === 1 ? 'scale-105' : ''}`}>
                        <span className={`text-[13px] font-semibold tabular-nums mb-2 ${rank === 1 ? 'text-foreground' : 'text-muted-foreground'}`}>{rank}</span>
                        <div className="w-14 h-14 rounded-full bg-secondary border border-border flex items-center justify-center text-lg font-medium text-foreground mb-2">
                          {entry.name.charAt(0)}
                        </div>
                        <p className="text-[13px] font-medium mb-1 max-w-[80px] text-center truncate">{entry.id === user?.id ? 'You' : entry.name}</p>
                        <p className="text-[12px] text-muted-foreground mb-2">{entry.xp.toLocaleString()} XP</p>
                        <div className="w-16 bg-secondary rounded-t-lg" style={{ height: `${heights[i] * 3}px` }}></div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Full Table — Apple Music charts style */}
              <div className="glass-card rounded-2xl overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left p-4 text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Rank</th>
                      <th className="text-left p-4 text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Player</th>
                      <th className="text-center p-4 text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Tier</th>
                      <th className="text-right p-4 text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Level</th>
                      <th className="text-right p-4 text-[11px] font-medium text-muted-foreground uppercase tracking-wide">Streak</th>
                      <th className="text-right p-4 text-[11px] font-medium text-muted-foreground uppercase tracking-wide">XP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaders.map((entry) => (
                      <tr key={entry.id}
                        className={`border-b border-border last:border-0 transition-colors ${entry.id === user?.id ? 'bg-primary/8' : 'hover:bg-accent/50'}`}>
                        <td className="p-4">
                          <span className="text-[14px] font-semibold tabular-nums text-muted-foreground">
                            {entry.rank}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-secondary border border-border flex items-center justify-center text-[12px] font-medium text-foreground">
                              {entry.name.charAt(0)}
                            </div>
                            <div>
                              <p className="text-[13px] font-medium text-foreground">
                                {entry.id === user?.id ? 'You' : entry.name}
                                {entry.id === user?.id && <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full bg-primary/15 text-primary font-medium">you</span>}
                              </p>
                              <p className="text-[11px] text-muted-foreground">{getLevelTitle(entry.level)}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-center text-[16px]">{entry.tier?.icon}</td>
                        <td className="p-4 text-right text-[13px] text-muted-foreground">{entry.level}</td>
                        <td className="p-4 text-right text-[13px]">
                          {entry.streak > 0 && <span className="flex items-center justify-end gap-1 text-muted-foreground"><Flame className="w-3 h-3 text-orange-400" /> {entry.streak}d</span>}
                        </td>
                        <td className="p-4 text-right">
                          <span className="text-[13px] font-medium tabular-nums text-foreground">
                            {entry.xp.toLocaleString()}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </TabsContent>

        {/* Season Rankings */}
        <TabsContent value="season" className="mt-4">
          {season ? (
            <>
              <div className="glass-card rounded-2xl p-6 mb-4 text-center">
                <h3 className="text-[15px] font-semibold text-foreground">{season.name}</h3>
                <p className="text-[13px] text-muted-foreground mt-0.5">{season.theme}</p>
              </div>
              {seasonEntries.length > 0 ? (
                <div className="glass-card rounded-2xl overflow-hidden divide-y divide-border">
                  {seasonEntries.map((e) => (
                    <div key={e.userId} className={`flex items-center justify-between p-4 ${e.userId === user?.id ? 'bg-primary/8' : ''}`}>
                      <div className="flex items-center gap-3">
                        <span className="w-8 text-center text-[14px] font-semibold tabular-nums text-muted-foreground">
                          {e.rank}
                        </span>
                        <div className="w-9 h-9 rounded-full bg-secondary border border-border flex items-center justify-center text-[13px] font-medium text-foreground">
                          {e.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-[13px] font-medium text-foreground">
                            {e.userId === user?.id ? 'You' : e.name}
                            {e.userId === user?.id && <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full bg-primary/15 text-primary font-medium">you</span>}
                          </p>
                          <p className="text-[11px] text-muted-foreground">Level {e.level}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[16px]">{e.tier.icon}</span>
                        <span className="text-[13px] font-medium tabular-nums text-foreground">{e.seasonXP.toLocaleString()} XP</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="glass-card rounded-2xl p-12 text-center">
                  <Trophy className="w-8 h-8 mx-auto mb-3 text-muted-foreground" />
                  <p className="text-[13px] text-muted-foreground">No season rankings yet. Start practicing to climb the ranks.</p>
                </div>
              )}
            </>
          ) : (
            <div className="glass-card rounded-2xl p-12 text-center">
              <Crown className="w-8 h-8 mx-auto mb-3 text-muted-foreground" />
              <p className="text-[13px] text-muted-foreground">No active season. Check back soon.</p>
            </div>
          )}
        </TabsContent>

        {/* Streak Calendar */}
        <TabsContent value="streak" className="mt-4">
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-[15px] font-semibold text-foreground mb-4">30-Day Activity Calendar</h3>
            <div className="grid grid-cols-10 gap-1.5">
              {streakCalendar.map((day, i) => (
                <div key={i}
                  className={`aspect-square rounded-md border ${day.active ? 'bg-primary/20 border-primary/30' : 'border-border bg-secondary/50'}`}
                  title={day.date}
                />
              ))}
            </div>
            <div className="flex items-center justify-between mt-4 text-[12px] text-muted-foreground">
              <span>30 days ago</span>
              <span className="flex items-center gap-2">
                <div className="w-3 h-3 rounded bg-primary/20 border border-primary/30" /> Active
                <div className="w-3 h-3 rounded bg-secondary/50 border border-border ml-2" /> Inactive
              </span>
              <span>Today</span>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
