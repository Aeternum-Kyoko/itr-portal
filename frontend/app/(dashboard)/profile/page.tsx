'use client';

import { useEffect, useState } from 'react';
import { userApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { formatDate, getLevelTitle, xpToNextLevel } from '@/lib/utils';
import { Zap, Award, Target, BookOpen, Trophy, Edit2, Save, X } from 'lucide-react';

interface UserStats {
  totalAttempts: number;
  completedAttempts: number;
  avgScore: number;
  badges: Array<{ badge: { name: string; icon: string; description: string } }>;
  quizTotal: number;
}

export default function ProfilePage() {
  const { user, setUser } = useAuthStore();
  const [stats, setStats] = useState<UserStats | null>(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    userApi.getStats().then(res => setStats(res.data.data)).catch(console.error);
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await userApi.updateProfile({ name });
      setUser(res.data.data);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;
  const { progress, current, next } = xpToNextLevel(user.xp, user.level);

  return (
    <div className="p-8 animate-fade-in space-y-6 max-w-3xl">
      <h1 className="text-2xl font-bold">My Profile</h1>

      {/* Profile Card */}
      <div className="glass rounded-2xl p-8 border border-white/10">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-3xl font-bold text-white">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            {editing ? (
              <div className="flex items-center gap-3 mb-2">
                <input value={name} onChange={e => setName(e.target.value)}
                  className="px-3 py-2 bg-white/5 border border-white/20 rounded-lg text-lg font-bold focus:outline-none focus:border-indigo-500" />
                <button onClick={handleSave} disabled={saving} className="p-2 bg-green-600 rounded-lg text-white"><Save className="w-4 h-4" /></button>
                <button onClick={() => { setEditing(false); setName(user.name); }} className="p-2 bg-white/10 rounded-lg"><X className="w-4 h-4" /></button>
              </div>
            ) : (
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-2xl font-bold">{user.name}</h2>
                <button onClick={() => setEditing(true)} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"><Edit2 className="w-4 h-4 text-muted-foreground" /></button>
              </div>
            )}
            <p className="text-muted-foreground text-sm">{user.email}</p>
            <p className="text-indigo-400 text-sm mt-1">Level {user.level} · {getLevelTitle(user.level)}</p>
          </div>
        </div>

        {/* XP Progress */}
        <div className="mt-6 p-4 rounded-xl bg-white/5 border border-white/10">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <span className="text-sm font-medium">{user.xp.toLocaleString()} XP</span>
            </div>
            <span className="text-xs text-muted-foreground">{progress}% to Level {user.level + 1}</span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
          </div>
          <div className="flex justify-between mt-1 text-xs text-muted-foreground">
            <span>{current} XP this level</span>
            <span>{next} XP needed</span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: <Target className="w-5 h-5" />, label: 'Cases Done', value: stats?.completedAttempts || 0, color: 'text-indigo-400' },
          { icon: <BookOpen className="w-5 h-5" />, label: 'Avg Score', value: `${stats?.avgScore || 0}%`, color: 'text-purple-400' },
          { icon: <Trophy className="w-5 h-5" />, label: 'Quiz Taken', value: stats?.quizTotal || 0, color: 'text-amber-400' },
          { icon: <Award className="w-5 h-5" />, label: 'Badges', value: stats?.badges.length || 0, color: 'text-green-400' },
        ].map((s, i) => (
          <div key={i} className="glass rounded-xl p-4 border border-white/10 text-center">
            <div className={`flex justify-center mb-2 ${s.color}`}>{s.icon}</div>
            <div className="text-xl font-bold">{s.value}</div>
            <div className="text-xs text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Badges */}
      <div className="glass rounded-2xl p-6 border border-white/10">
        <h3 className="font-semibold mb-4 flex items-center gap-2"><Award className="w-5 h-5 text-amber-400" />Earned Badges</h3>
        {stats?.badges && stats.badges.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {stats.badges.map((ub, i) => (
              <div key={i} className="glass rounded-xl p-4 border border-white/10 text-center">
                <span className="text-3xl block mb-2">{ub.badge.icon}</span>
                <p className="text-xs font-medium">{ub.badge.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5 leading-tight">{ub.badge.description}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Award className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm">Complete practice cases to earn badges!</p>
          </div>
        )}
      </div>
    </div>
  );
}
