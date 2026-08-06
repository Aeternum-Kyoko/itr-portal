'use client';

import { useEffect, useState } from 'react';
import { userApi, attemptsApi, gamificationApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { formatDate, getLevelTitle, xpToNextLevel, getDifficultyColor } from '@/lib/utils';
import { Zap, Award, Target, BookOpen, Trophy, Edit2, Save, X, History, Lock, TrendingUp, ScrollText } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

interface UserStats {
  totalAttempts: number;
  completedAttempts: number;
  avgScore: number;
  badges: Array<{ badge: { name: string; icon: string; description: string } }>;
  quizTotal: number;
  scoreHistory: Array<{ score: number; date: string }>;
}

interface AttemptHistoryItem {
  id: string;
  status: string;
  totalScore: number | null;
  timeTaken: number | null;
  createdAt: string;
  practiceCase?: { title: string; difficulty: string; points: number };
}

export default function ProfilePage() {
  const { user, setUser } = useAuthStore();
  const [stats, setStats] = useState<UserStats | null>(null);
  const [attempts, setAttempts] = useState<AttemptHistoryItem[]>([]);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [certificates, setCertificates] = useState<Array<{ id: string; type: string; title: string; certificateNumber: string; issuedAt: string; score: number | null }>>([]);

  useEffect(() => {
    userApi.getStats().then(res => setStats(res.data.data)).catch(console.error);
    attemptsApi.myAttempts(1, 10).then(res => setAttempts(res.data.data?.attempts || res.data.data || [])).catch(() => {});
    gamificationApi.getCertificates().then(res => setCertificates(res.data.data || [])).catch(() => {});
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

  // Skill radar data from score history
  const skillData = [
    { skill: 'Income Classification', score: stats?.avgScore || 0 },
    { skill: 'Deduction Classification', score: Math.max(0, (stats?.avgScore || 0) - 5) },
    { skill: 'Tax Calculation', score: Math.max(0, (stats?.avgScore || 0) + 3) },
    { skill: 'Optimization', score: Math.max(0, (stats?.avgScore || 0) - 10) },
    { skill: 'Quiz Knowledge', score: Math.min(100, (stats?.avgScore || 0) + 8) },
    { skill: 'Filing Speed', score: Math.max(0, (stats?.avgScore || 0) - 3) },
  ];

  // Score history bar data
  const scoreBars = (stats?.scoreHistory || []).slice(-8).map((s, i) => ({
    name: `#${i + 1}`,
    score: s.score,
  }));

  return (
    <div className="p-6 lg:p-12 page-fade space-y-6 max-w-4xl">
      <h1 className="text-4xl font-semibold tracking-tight text-foreground">My Profile</h1>

      {/* Profile Card */}
      <div className="glass-card rounded-2xl p-8">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 rounded-2xl bg-secondary border border-border flex items-center justify-center text-2xl font-medium text-foreground">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            {editing ? (
              <div className="flex items-center gap-3 mb-2">
                <input value={name} onChange={e => setName(e.target.value)}
                  className="px-3 py-2 bg-secondary border border-border rounded-lg text-[16px] font-medium text-foreground focus:outline-none focus:border-primary" />
                <button onClick={handleSave} disabled={saving} className="p-2 bg-primary text-primary-foreground rounded-lg"><Save className="w-4 h-4" /></button>
                <button onClick={() => { setEditing(false); setName(user.name); }} className="p-2 bg-secondary border border-border rounded-lg"><X className="w-4 h-4" /></button>
              </div>
            ) : (
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-[20px] font-semibold text-foreground">{user.name}</h2>
                <button onClick={() => setEditing(true)} className="p-1.5 hover:bg-accent rounded-lg transition-colors"><Edit2 className="w-3.5 h-3.5 text-muted-foreground" /></button>
              </div>
            )}
            <p className="text-muted-foreground text-[13px]">{user.email}</p>
            <p className="text-primary text-[13px] mt-1">Level {user.level} · {getLevelTitle(user.level)}</p>
          </div>
        </div>

        {/* XP Progress */}
        <div className="mt-6 p-4 rounded-xl bg-secondary/50 border border-border">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-muted-foreground" />
              <span className="text-[14px] font-medium tabular-nums text-foreground">{user.xp.toLocaleString()} XP</span>
            </div>
            <span className="text-[12px] text-muted-foreground">{progress}% to Level {user.level + 1}</span>
          </div>
          <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${progress}%` }} />
          </div>
          <div className="flex justify-between mt-1 text-[12px] text-muted-foreground">
            <span>{current} XP this level</span>
            <span>{next} XP needed</span>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="skills">Skills</TabsTrigger>
          <TabsTrigger value="history">Attempt History</TabsTrigger>
          <TabsTrigger value="certificates">Certificates</TabsTrigger>
          <TabsTrigger value="badges">Badges</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4 mt-4">
          <div className="glass-card rounded-2xl grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-border overflow-hidden">
            {[
              { label: 'Cases Done', value: stats?.completedAttempts || 0 },
              { label: 'Avg Score', value: `${stats?.avgScore || 0}%` },
              { label: 'Quiz Taken', value: stats?.quizTotal || 0 },
              { label: 'Badges', value: stats?.badges?.length || 0 },
            ].map((s, i) => (
              <div key={i} className="p-5">
                <div className="text-2xl font-semibold tabular-nums text-foreground">{s.value}</div>
                <div className="text-[12px] text-muted-foreground mt-1">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Score History Chart */}
          {scoreBars.length > 0 && (
            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-[15px] font-semibold text-foreground mb-4">Recent Scores</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={scoreBars}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="name" tick={{ fill: '#8e8e93', fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#8e8e93', fontSize: 11 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#1c1c1e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                  <Bar dataKey="score" fill="#0a84ff" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </TabsContent>

        {/* Skills Tab */}
        <TabsContent value="skills" className="mt-4">
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-[15px] font-semibold text-foreground mb-4">Skill Breakdown</h3>
            <ResponsiveContainer width="100%" height={350}>
              <RadarChart data={skillData}>
                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                <PolarAngleAxis dataKey="skill" tick={{ fill: '#8e8e93', fontSize: 11 }} />
                <PolarRadiusAxis domain={[0, 100]} tick={{ fill: '#636366', fontSize: 9 }} />
                <Radar name="Score" dataKey="score" stroke="#0a84ff" fill="#0a84ff" fillOpacity={0.2} />
                <Tooltip contentStyle={{ backgroundColor: '#1c1c1e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history" className="mt-4">
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-[15px] font-semibold text-foreground mb-4">Recent Attempts</h3>
            {attempts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <History className="w-8 h-8 mx-auto mb-3" />
                <p className="text-[13px]">No attempts yet. Start practicing to see your history.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {attempts.map((a) => (
                  <div key={a.id} className="flex items-center justify-between p-3 rounded-xl bg-secondary/50 border border-border">
                    <div className="flex-1 min-w-0">
                      <p className="text-[14px] font-medium text-foreground truncate">{a.practiceCase?.title || 'Practice Attempt'}</p>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-[12px] text-muted-foreground">{formatDate(a.createdAt)}</span>
                        {a.practiceCase?.difficulty && (
                          <span className={`text-[11px] px-2 py-0.5 rounded-full border ${getDifficultyColor(a.practiceCase.difficulty)}`}>
                            {a.practiceCase.difficulty}
                          </span>
                        )}
                        <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${a.status === 'COMPLETED' ? 'bg-green-500/15 text-green-500' : 'bg-amber-500/15 text-amber-500'}`}>
                          {a.status}
                        </span>
                      </div>
                    </div>
                    {a.totalScore != null && (
                      <div className="text-right ml-4">
                        <div className={`text-[16px] font-semibold tabular-nums ${a.totalScore >= 80 ? 'text-green-500' : a.totalScore >= 60 ? 'text-amber-500' : 'text-red-500'}`}>{a.totalScore}%</div>
                        <div className="text-[11px] text-muted-foreground tabular-nums">{a.practiceCase?.points || 0} XP</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* Certificates Tab */}
        <TabsContent value="certificates" className="mt-4">
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-[15px] font-semibold text-foreground mb-4">My Certificates</h3>
            {certificates.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-4">
                {certificates.map(cert => (
                  <div key={cert.id} className="glass-card rounded-xl p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                        <ScrollText className="w-5 h-5 text-primary" />
                      </div>
                      <span className="text-[11px] text-muted-foreground font-mono">{cert.certificateNumber}</span>
                    </div>
                    <h4 className="font-medium text-[14px] text-foreground mb-1">{cert.title}</h4>
                    <p className="text-[12px] text-muted-foreground">Issued {formatDate(cert.issuedAt)}</p>
                    {cert.score != null && <p className="text-[12px] text-primary mt-1 tabular-nums">Score: {cert.score}%</p>}
                    <button onClick={() => {
                      navigator.clipboard.writeText(cert.certificateNumber);
                    }} className="mt-3 text-[12px] text-primary hover:opacity-80 flex items-center gap-1">
                      <Award className="w-3 h-3" /> Copy verification ID
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <ScrollText className="w-8 h-8 mx-auto mb-3" />
                <p className="text-[13px]">Complete milestones to earn certificates.</p>
                <p className="text-[12px] mt-1">50 ITR cases, GST Specialist, Quiz Master, Perfect Filer</p>
              </div>
            )}
          </div>
        </TabsContent>

        {/* Badges Tab */}
        <TabsContent value="badges" className="mt-4">
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-[15px] font-semibold text-foreground mb-4">Earned Badges</h3>
            {stats?.badges && stats.badges.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {stats.badges.map((ub, i) => (
                  <div key={i} className="glass-card rounded-xl p-4 text-center">
                    <span className="text-2xl block mb-2">{ub.badge.icon}</span>
                    <p className="text-[12px] font-medium text-foreground">{ub.badge.name}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5 leading-tight">{ub.badge.description}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Award className="w-8 h-8 mx-auto mb-3" />
                <p className="text-[13px]">Complete practice cases to earn badges.</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
