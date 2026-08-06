'use client';

import { useEffect, useState } from 'react';
import { simulationApi } from '@/lib/api';
import {
  Brain, TrendingUp, TrendingDown, Minus, Target, Lightbulb,
  AlertTriangle, CheckCircle, Clock, Zap, BookOpen, ArrowRight,
  Sparkles, Activity, Award, ChevronRight,
} from 'lucide-react';
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell,
} from 'recharts';
import Link from 'next/link';

interface AIUserProfile {
  userId: string;
  overallProfile: {
    totalCaseStudies: number;
    completedCaseStudies: number;
    inProgressCaseStudies: number;
    averageScore: number;
    bestScore: number;
    averageTimeMinutes: number;
    currentStreak: number;
    xp: number;
    level: number;
  };
  skillBreakdown: Array<{
    skill: string;
    level: number;
    trend: 'improving' | 'declining' | 'stable';
    attempts: number;
  }>;
  tierProgress: Array<{
    tier: number;
    label: string;
    totalCases: number;
    completedCases: number;
    averageScore: number;
  }>;
  learningStyle: {
    preferredContentType: 'practice-cases' | 'quizzes' | 'balanced' | 'reading';
    paceStyle: 'fast' | 'moderate' | 'thorough';
    difficultyPreference: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
    engagementLevel: 'high' | 'medium' | 'low';
  };
  weakAreas: Array<{
    area: string;
    currentLevel: number;
    recommendedAction: string;
    relatedCases: string[];
  }>;
  strengths: string[];
  personalizedRecommendations: Array<{
    type: 'CASE_STUDY' | 'PRACTICE_CASE' | 'QUIZ' | 'ARTICLE';
    title: string;
    reason: string;
    priority: 'high' | 'medium' | 'low';
  }>;
  behavioralInsights: {
    timeManagementScore: number;
    accuracyScore: number;
    consistencyScore: number;
    improvementTrend: number;
    riskOfChurn: boolean;
    riskFactors: string[];
  };
  aiSummary: string;
}

const TREND_ICONS = {
  improving: <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />,
  declining: <TrendingDown className="w-3.5 h-3.5 text-red-500" />,
  stable: <Minus className="w-3.5 h-3.5 text-muted-foreground" />,
};

const PRIORITY_STYLES = {
  high: { bg: 'bg-red-500/10', text: 'text-red-500', label: 'High Priority' },
  medium: { bg: 'bg-amber-500/10', text: 'text-amber-500', label: 'Medium' },
  low: { bg: 'bg-blue-500/10', text: 'text-blue-500', label: 'Low' },
};

const REC_ICONS = {
  CASE_STUDY: <BriefcaseIcon />,
  PRACTICE_CASE: <BookOpen className="w-4 h-4" />,
  QUIZ: <Target className="w-4 h-4" />,
  ARTICLE: <BookOpen className="w-4 h-4" />,
};

function BriefcaseIcon() {
  return <Award className="w-4 h-4" />;
}

function getScoreColor(score: number) {
  if (score >= 80) return 'hsl(142, 71%, 45%)';
  if (score >= 60) return 'hsl(38, 92%, 50%)';
  if (score >= 40) return 'hsl(0, 84%, 60%)';
  return 'hsl(0, 0%, 50%)';
}

function getEngagementColor(level: string) {
  if (level === 'high') return 'text-emerald-500';
  if (level === 'medium') return 'text-amber-500';
  return 'text-red-500';
}

export function AIInsightsDashboard() {
  const [profile, setProfile] = useState<AIUserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    simulationApi.getAIProfile()
      .then(res => setProfile(res.data.data))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="glass-card rounded-2xl p-8 flex items-center justify-center min-h-[300px]">
        <div className="flex flex-col items-center gap-3">
          <Brain className="w-8 h-8 text-primary animate-pulse" />
          <p className="text-[13px] text-muted-foreground">Analyzing your learning patterns...</p>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="glass-card rounded-2xl p-8 flex items-center justify-center min-h-[200px]">
        <div className="flex flex-col items-center gap-2 text-center">
          <AlertTriangle className="w-6 h-6 text-muted-foreground" />
          <p className="text-[13px] text-muted-foreground">AI insights unavailable. Complete some practice cases to unlock personalized analysis.</p>
        </div>
      </div>
    );
  }

  const radarData = profile.skillBreakdown
    .filter(s => s.attempts > 0)
    .map(s => ({ skill: s.skill, level: s.level }));

  const behavioralData = [
    { name: 'Accuracy', value: profile.behavioralInsights.accuracyScore },
    { name: 'Consistency', value: profile.behavioralInsights.consistencyScore },
    { name: 'Time Mgmt', value: profile.behavioralInsights.timeManagementScore },
  ];

  return (
    <div className="space-y-6">
      {/* AI Summary Banner */}
      <div className="glass-card rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
        <div className="relative flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-primary/12 flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="text-[15px] font-semibold text-foreground mb-2">AI Learning Summary</h3>
            <p className="text-[13px] text-muted-foreground leading-relaxed">{profile.aiSummary}</p>
          </div>
        </div>
      </div>

      {/* Top Row: Skill Radar + Behavioral Insights */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Skill Breakdown Radar */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Brain className="w-4 h-4 text-primary" />
            <h3 className="text-[15px] font-semibold text-foreground">Skill Breakdown</h3>
          </div>
          {radarData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="hsl(0, 0%, 100%, 0.08)" />
                <PolarAngleAxis dataKey="skill" tick={{ fill: 'hsl(0, 0%, 58%)', fontSize: 10 }} />
                <PolarRadiusAxis domain={[0, 100]} tick={{ fill: 'hsl(0, 0%, 40%)', fontSize: 9 }} stroke="hsl(0, 0%, 100%, 0.06)" />
                <Radar dataKey="level" stroke="hsl(211, 100%, 50%)" fill="hsl(211, 100%, 50%)" fillOpacity={0.15} strokeWidth={2} />
                <Tooltip contentStyle={{ backgroundColor: 'hsl(0, 0%, 8%)', border: '1px solid hsl(0, 0%, 15%)', borderRadius: '12px', fontSize: '12px' }} />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[280px] flex items-center justify-center text-muted-foreground text-[13px] rounded-xl border border-dashed border-border">
              Complete practice cases to see skill analysis
            </div>
          )}
          {/* Skill details list */}
          <div className="mt-4 space-y-1.5">
            {profile.skillBreakdown.filter(s => s.attempts > 0).map((skill, i) => (
              <div key={i} className="flex items-center justify-between py-1.5 px-3 rounded-lg hover:bg-accent/40 transition-colors">
                <div className="flex items-center gap-2">
                  <span className="text-[12px] text-foreground font-medium">{skill.skill}</span>
                  {TREND_ICONS[skill.trend]}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-muted-foreground">{skill.attempts} attempts</span>
                  <span className="text-[13px] font-semibold tabular-nums" style={{ color: getScoreColor(skill.level) }}>{skill.level}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Behavioral Insights */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-primary" />
            <h3 className="text-[15px] font-semibold text-foreground">Behavioral Insights</h3>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={behavioralData} layout="vertical" margin={{ left: 20, right: 20 }}>
              <XAxis type="number" domain={[0, 100]} tick={{ fill: 'hsl(0, 0%, 58%)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: 'hsl(0, 0%, 58%)', fontSize: 11 }} axisLine={false} tickLine={false} width={70} />
              <Tooltip contentStyle={{ backgroundColor: 'hsl(0, 0%, 8%)', border: '1px solid hsl(0, 0%, 15%)', borderRadius: '12px', fontSize: '12px' }} cursor={{ fill: 'hsl(0, 0%, 100%, 0.04)' }} />
              <Bar dataKey="value" radius={[6, 6, 6, 6]} barSize={20}>
                {behavioralData.map((entry, i) => (
                  <Cell key={i} fill={getScoreColor(entry.value)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          {/* Improvement trend indicator */}
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <TrendingUp className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-[11px] text-muted-foreground font-medium">Improvement Trend</span>
              </div>
              <span className={`text-lg font-semibold tabular-nums ${profile.behavioralInsights.improvementTrend > 0 ? 'text-emerald-500' : profile.behavioralInsights.improvementTrend < 0 ? 'text-red-500' : 'text-muted-foreground'}`}>
                {profile.behavioralInsights.improvementTrend > 0 ? '+' : ''}{profile.behavioralInsights.improvementTrend} pts
              </span>
            </div>
            <div className="rounded-xl border border-border p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <Zap className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-[11px] text-muted-foreground font-medium">Engagement</span>
              </div>
              <span className={`text-lg font-semibold capitalize ${getEngagementColor(profile.learningStyle.engagementLevel)}`}>
                {profile.learningStyle.engagementLevel}
              </span>
            </div>
          </div>

          {/* Risk warning */}
          {profile.behavioralInsights.riskOfChurn && (
            <div className="mt-3 rounded-xl bg-red-500/8 border border-red-500/20 p-3 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-[12px] font-medium text-red-500">Disengagement Risk Detected</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{profile.behavioralInsights.riskFactors.join(', ')}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Learning Style + Tier Progress */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Learning Style */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Lightbulb className="w-4 h-4 text-primary" />
            <h3 className="text-[15px] font-semibold text-foreground">Learning Style</h3>
          </div>
          <div className="space-y-3">
            <StyleRow label="Content Preference" value={profile.learningStyle.preferredContentType.replace(/-/g, ' ')} />
            <StyleRow label="Pace" value={profile.learningStyle.paceStyle} />
            <StyleRow label="Difficulty Level" value={profile.learningStyle.difficultyPreference.toLowerCase()} />
            <StyleRow label="Engagement" value={profile.learningStyle.engagementLevel} />
          </div>
          <div className="mt-4 pt-4 border-t border-border">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div>
                <div className="text-xl font-semibold tabular-nums text-foreground">{profile.overallProfile.currentStreak}</div>
                <div className="text-[10px] text-muted-foreground">day streak</div>
              </div>
              <div>
                <div className="text-xl font-semibold tabular-nums text-foreground">{profile.overallProfile.averageTimeMinutes}</div>
                <div className="text-[10px] text-muted-foreground">avg minutes</div>
              </div>
              <div>
                <div className="text-xl font-semibold tabular-nums text-foreground">{profile.overallProfile.bestScore}</div>
                <div className="text-[10px] text-muted-foreground">best score</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tier Progress */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-4 h-4 text-primary" />
            <h3 className="text-[15px] font-semibold text-foreground">Tier Progress</h3>
          </div>
          {profile.tierProgress.length > 0 ? (
            <div className="space-y-3">
              {profile.tierProgress.map(tier => {
                const completionRate = tier.totalCases > 0 ? (tier.completedCases / tier.totalCases) * 100 : 0;
                return (
                  <div key={tier.tier} className="rounded-xl border border-border p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">
                          Tier {tier.tier}
                        </span>
                        <span className="text-[13px] font-medium text-foreground">{tier.label}</span>
                      </div>
                      <span className="text-[12px] text-muted-foreground tabular-nums">
                        {tier.completedCases}/{tier.totalCases} completed
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-secondary overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${completionRate}%`, backgroundColor: getScoreColor(tier.averageScore || 50) }}
                      />
                    </div>
                    {tier.completedCases > 0 && (
                      <div className="mt-1.5 flex items-center justify-between">
                        <span className="text-[11px] text-muted-foreground">Avg score</span>
                        <span className="text-[12px] font-semibold tabular-nums" style={{ color: getScoreColor(tier.averageScore) }}>
                          {tier.averageScore}%
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="h-32 flex items-center justify-center text-muted-foreground text-[13px] rounded-xl border border-dashed border-border">
              Start a case study to track tier progress
            </div>
          )}
        </div>
      </div>

      {/* Weak Areas + Strengths */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Weak Areas */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <h3 className="text-[15px] font-semibold text-foreground">Areas to Improve</h3>
          </div>
          {profile.weakAreas.length > 0 ? (
            <div className="space-y-3">
              {profile.weakAreas.map((area, i) => (
                <div key={i} className="rounded-xl border border-border p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[13px] font-medium text-foreground">{area.area}</span>
                    <span className="text-[12px] font-semibold tabular-nums text-amber-500">{area.currentLevel}%</span>
                  </div>
                  <p className="text-[12px] text-muted-foreground leading-relaxed mb-2">{area.recommendedAction}</p>
                  {area.relatedCases.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {area.relatedCases.map((c, j) => (
                        <span key={j} className="text-[10px] px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">
                          {c}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-32 text-center rounded-xl border border-dashed border-border">
              <CheckCircle className="w-6 h-6 text-emerald-500 mb-2" />
              <p className="text-[12px] text-muted-foreground">No weak areas detected yet. Keep practicing!</p>
            </div>
          )}
        </div>

        {/* Strengths */}
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle className="w-4 h-4 text-emerald-500" />
            <h3 className="text-[15px] font-semibold text-foreground">Your Strengths</h3>
          </div>
          {profile.strengths.length > 0 ? (
            <div className="space-y-2">
              {profile.strengths.map((strength, i) => (
                <div key={i} className="flex items-center gap-3 rounded-xl border border-border p-3.5 hover:bg-accent/40 transition-colors">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                    <Award className="w-4 h-4 text-emerald-500" />
                  </div>
                  <span className="text-[13px] font-medium text-foreground">{strength}</span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto" />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-32 text-center rounded-xl border border-dashed border-border">
              <Target className="w-6 h-6 text-muted-foreground mb-2" />
              <p className="text-[12px] text-muted-foreground">Score 70%+ in a skill to see it here</p>
            </div>
          )}

          {/* Overall stats summary */}
          <div className="mt-4 pt-4 border-t border-border grid grid-cols-4 gap-2 text-center">
            <div>
              <div className="text-lg font-semibold tabular-nums text-foreground">{profile.overallProfile.completedCaseStudies}</div>
              <div className="text-[10px] text-muted-foreground">completed</div>
            </div>
            <div>
              <div className="text-lg font-semibold tabular-nums text-foreground">{profile.overallProfile.inProgressCaseStudies}</div>
              <div className="text-[10px] text-muted-foreground">in progress</div>
            </div>
            <div>
              <div className="text-lg font-semibold tabular-nums text-foreground">{profile.overallProfile.averageScore}</div>
              <div className="text-[10px] text-muted-foreground">avg score</div>
            </div>
            <div>
              <div className="text-lg font-semibold tabular-nums text-foreground">{profile.overallProfile.level}</div>
              <div className="text-[10px] text-muted-foreground">level</div>
            </div>
          </div>
        </div>
      </div>

      {/* Personalized Recommendations */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-4 h-4 text-primary" />
          <h3 className="text-[15px] font-semibold text-foreground">Personalized Recommendations</h3>
        </div>
        {profile.personalizedRecommendations.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-3">
            {profile.personalizedRecommendations.map((rec, i) => {
              const style = PRIORITY_STYLES[rec.priority];
              return (
                <Link
                  key={i}
                  href={rec.type === 'CASE_STUDY' ? '/simulation' : rec.type === 'QUIZ' ? '/quiz' : rec.type === 'ARTICLE' ? '/articles' : '/practice'}
                  className="block rounded-xl border border-border p-4 hover:bg-accent/40 transition-colors group"
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-lg ${style.bg} flex items-center justify-center flex-shrink-0`}>
                      {REC_ICONS[rec.type]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${style.bg} ${style.text} font-medium`}>
                          {style.label}
                        </span>
                      </div>
                      <p className="text-[13px] font-medium text-foreground truncate">{rec.title}</p>
                      <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">{rec.reason}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground flex-shrink-0 mt-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-32 text-center rounded-xl border border-dashed border-border">
            <Lightbulb className="w-6 h-6 text-muted-foreground mb-2" />
            <p className="text-[12px] text-muted-foreground">Recommendations will appear after you complete a few practice cases</p>
          </div>
        )}
      </div>
    </div>
  );
}

function StyleRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[12px] text-muted-foreground">{label}</span>
      <span className="text-[13px] font-medium text-foreground capitalize">{value}</span>
    </div>
  );
}
