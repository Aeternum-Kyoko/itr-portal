'use client';

import { useEffect, useState } from 'react';
import { leaderboardApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Trophy, Zap, Medal } from 'lucide-react';
import { getLevelTitle } from '@/lib/utils';

interface LeaderboardEntry {
  id: string;
  name: string;
  xp: number;
  level: number;
  streak: number;
  rank: number;
  avatarUrl?: string;
}

export default function LeaderboardPage() {
  const { user } = useAuthStore();
  const [leaders, setLeaders] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    leaderboardApi.get(50)
      .then(res => setLeaders(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  const top3 = leaders.slice(0, 3);
  const rest = leaders.slice(3);
  const userRank = leaders.findIndex(l => l.id === user?.id) + 1;

  return (
    <div className="p-8 animate-fade-in">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold mb-2 flex items-center justify-center gap-2">
          <Trophy className="w-7 h-7 text-amber-400" /> Global Leaderboard
        </h1>
        <p className="text-muted-foreground">Top tax practitioners ranked by XP</p>
        {userRank > 0 && <p className="text-sm text-indigo-400 mt-2">Your rank: #{userRank}</p>}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1,2,3,4,5].map(i => <div key={i} className="glass rounded-xl h-16 border border-white/10 animate-pulse" />)}
        </div>
      ) : (
        <>
          {/* Top 3 Podium */}
          {top3.length >= 3 && (
            <div className="flex items-end justify-center gap-4 mb-10">
              {[top3[1], top3[0], top3[2]].map((entry, i) => {
                const rank = i === 1 ? 1 : i === 0 ? 2 : 3;
                const heights = [24, 32, 20];
                const icons = ['🥈', '🥇', '🥉'];
                const colors = ['from-slate-600 to-slate-500', 'from-amber-600 to-yellow-500', 'from-orange-700 to-orange-600'];
                return (
                  <div key={entry.id} className={`flex flex-col items-center ${rank === 1 ? 'scale-110' : ''}`}>
                    <div className="text-3xl mb-2">{icons[i]}</div>
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xl font-bold text-white mb-2">
                      {entry.name.charAt(0)}
                    </div>
                    <p className="text-sm font-semibold mb-1 max-w-[80px] text-center truncate">{entry.id === user?.id ? 'You' : entry.name}</p>
                    <p className="text-xs text-indigo-400 mb-2">{entry.xp.toLocaleString()} XP</p>
                    <div className={`w-20 bg-gradient-to-t ${colors[i]} rounded-t-lg`} style={{ height: `${heights[i] * 3}px` }}></div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Full Table */}
          <div className="glass rounded-2xl border border-white/10 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left p-4 text-xs font-medium text-muted-foreground uppercase tracking-wide">Rank</th>
                  <th className="text-left p-4 text-xs font-medium text-muted-foreground uppercase tracking-wide">Player</th>
                  <th className="text-right p-4 text-xs font-medium text-muted-foreground uppercase tracking-wide">Level</th>
                  <th className="text-right p-4 text-xs font-medium text-muted-foreground uppercase tracking-wide">Streak</th>
                  <th className="text-right p-4 text-xs font-medium text-muted-foreground uppercase tracking-wide">XP</th>
                </tr>
              </thead>
              <tbody>
                {leaders.map((entry) => (
                  <tr key={entry.id}
                    className={`border-b border-white/5 transition-colors ${entry.id === user?.id ? 'bg-indigo-600/10' : 'hover:bg-white/5'}`}>
                    <td className="p-4">
                      <span className={`text-sm font-bold ${entry.rank <= 3 ? 'text-amber-400' : 'text-muted-foreground'}`}>
                        {entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : `#${entry.rank}`}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-sm font-bold text-white">
                          {entry.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{entry.id === user?.id ? 'You ✨' : entry.name}</p>
                          <p className="text-xs text-muted-foreground">{getLevelTitle(entry.level)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-right text-sm text-muted-foreground">Lv.{entry.level}</td>
                    <td className="p-4 text-right text-sm">
                      {entry.streak > 0 && <span className="text-orange-400">🔥 {entry.streak}d</span>}
                    </td>
                    <td className="p-4 text-right">
                      <span className="flex items-center justify-end gap-1 text-sm font-semibold text-indigo-300">
                        <Zap className="w-3 h-3 text-amber-400" />{entry.xp.toLocaleString()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
