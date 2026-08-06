'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { challengeApi } from '@/lib/api';
import { Trophy, ArrowLeft, Crown, Medal, Loader2 } from 'lucide-react';
import Link from 'next/link';

interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  avatarUrl: string | null;
  level: number;
  score: number;
  timeTakenSec: number | null;
}

export default function ChallengeLeaderboardPage() {
  const { id } = useParams<{ id: string }>();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    challengeApi.leaderboard(id).then(res => setEntries(res.data.data || []))
      .catch(console.error).finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="p-8 flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="p-8 animate-fade-in max-w-3xl">
      <Link href="/challenges" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Challenges
      </Link>

      <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <Trophy className="w-7 h-7 text-amber-400" /> Challenge Leaderboard
      </h1>

      {entries.length === 0 ? (
        <div className="glass rounded-2xl p-12 border border-white/10 text-center">
          <Trophy className="w-16 h-16 mx-auto mb-4 text-amber-400 opacity-50" />
          <p className="text-sm text-muted-foreground">No attempts yet. Be the first to compete!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {/* Podium for top 3 */}
          {entries.length >= 3 && (
            <div className="grid grid-cols-3 gap-4 mb-6">
              {[1, 0, 2].map(pos => {
                const e = entries[pos];
                if (!e) return <div key={pos} />;
                const heights = ['h-24', 'h-32', 'h-20'];
                const colors = ['from-gray-400 to-gray-600', 'from-amber-400 to-yellow-600', 'from-orange-400 to-amber-600'];
                const icons = [Medal, Crown, Medal];
                const Icon = icons[pos];
                return (
                  <div key={pos} className="flex flex-col items-center">
                    <div className="w-14 h-14 rounded-full bg-primary flex items-center justify-center text-xl font-bold text-white mb-2">
                      {e.name.charAt(0).toUpperCase()}
                    </div>
                    <p className="text-sm font-medium truncate max-w-full">{e.name}</p>
                    <p className="text-xs text-amber-400 font-bold">{e.score}%</p>
                    <div className={`w-full ${heights[pos]} bg-gradient-to-b ${colors[pos]} rounded-t-xl mt-2 flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Full table */}
          <div className="glass rounded-2xl border border-white/10 overflow-hidden">
            {entries.map((e, i) => (
              <div key={e.userId} className={`flex items-center justify-between p-4 ${i !== entries.length - 1 ? 'border-b border-white/5' : ''} ${i < 3 ? 'bg-amber-500/5' : ''}`}>
                <div className="flex items-center gap-3">
                  <span className={`w-8 text-center font-bold ${i === 0 ? 'text-amber-400' : i === 1 ? 'text-gray-400' : i === 2 ? 'text-orange-400' : 'text-muted-foreground'}`}>
                    #{e.rank}
                  </span>
                  <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-sm font-bold text-white">
                    {e.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{e.name}</p>
                    <p className="text-xs text-muted-foreground">Level {e.level}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  {e.timeTakenSec && <span className="text-xs text-muted-foreground">{Math.floor(e.timeTakenSec / 60)}m {e.timeTakenSec % 60}s</span>}
                  <span className={`text-lg font-bold ${e.score >= 80 ? 'text-green-400' : e.score >= 60 ? 'text-amber-400' : 'text-red-400'}`}>{e.score}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
