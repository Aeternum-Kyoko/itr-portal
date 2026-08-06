'use client';

import { useEffect, useState } from 'react';
import { simulationApi, mlApi } from '@/lib/api';
import Link from 'next/link';
import {
  Briefcase, ArrowRight, CheckCircle, Clock, Loader2,
  FileText, AlertTriangle, ChevronDown, Award, Lock,
  Sparkles, Target,
} from 'lucide-react';

interface CaseStudyItem {
  id: string;
  tier: number;
  title: string;
  category: string;
  estimatedTime: number;
  attempt: { id: string; status: string; score: number | null } | null;
}

interface TierInfo {
  tier: number;
  label: string;
  description: string;
  color: string;
  icon: string;
}

const TIER_ICONS: Record<number, string> = {
  1: '1', 2: '2', 3: '3', 4: '4', 5: '5',
};

interface MLRecommendation {
  cases: Array<{
    case_id: string;
    title: string;
    tier: number;
    category: string;
    estimated_time_min: number;
    match_score: number;
    reason: string;
  }>;
  user_difficulty: string;
  highest_completed_tier: number;
  weak_areas: string[];
}

export default function SimulationPage() {
  const [cases, setCases] = useState<CaseStudyItem[]>([]);
  const [tiers, setTiers] = useState<TierInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedTier, setExpandedTier] = useState<number | null>(1);
  const [mlRecs, setMlRecs] = useState<MLRecommendation | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const [casesRes, tiersRes] = await Promise.all([
          simulationApi.listCases(),
          simulationApi.getTiers(),
        ]);
        setCases(casesRes.data.data || []);
        setTiers(tiersRes.data.data || []);

        // Fetch ML recommendations (non-blocking, fail silently)
        mlApi.getSimulationCases(5)
          .then(res => setMlRecs(res.data.data))
          .catch(() => {});
      } catch (err) {
        console.error('Failed to load case studies', err);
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

  const casesByTier = (tier: number) => cases.filter(c => c.tier === tier);
  const tierProgress = (tier: number) => {
    const tierCases = casesByTier(tier);
    const completed = tierCases.filter(c => c.attempt?.status === 'SUBMITTED').length;
    return { completed, total: tierCases.length };
  };

  return (
    <div className="p-6 lg:p-12 max-w-5xl page-fade">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground">CA Case Studies</h1>
        <p className="text-muted-foreground mt-1 text-[14px]">
          Solve real-world ITR and GST filing case studies as a CA. Progress through 5 tiers from Beginner to Expert.
        </p>
      </div>

      {/* Stats Overview — single surface, hairline dividers */}
      <div className="glass-card rounded-2xl grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-border overflow-hidden mb-8">
        <div className="p-5">
          <div className="text-2xl font-semibold tabular-nums text-foreground">{cases.length}</div>
          <div className="text-[12px] text-muted-foreground mt-1">Total Cases</div>
        </div>
        <div className="p-5">
          <div className="text-2xl font-semibold tabular-nums text-foreground">
            {cases.filter(c => c.attempt?.status === 'SUBMITTED').length}
          </div>
          <div className="text-[12px] text-muted-foreground mt-1">Completed</div>
        </div>
        <div className="p-5">
          <div className="text-2xl font-semibold tabular-nums text-foreground">
            {cases.filter(c => c.attempt?.status === 'IN_PROGRESS').length}
          </div>
          <div className="text-[12px] text-muted-foreground mt-1">In Progress</div>
        </div>
        <div className="p-5">
          <div className="text-2xl font-semibold tabular-nums text-foreground">
            {(() => {
              const submitted = cases.filter(c => c.attempt?.status === 'SUBMITTED' && c.attempt?.score !== null);
              return submitted.length > 0 ? Math.round(submitted.reduce((acc, c) => acc + (c.attempt?.score || 0), 0) / submitted.length) : 0;
            })()}
          </div>
          <div className="text-[12px] text-muted-foreground mt-1">Avg Score</div>
        </div>
      </div>

      {/* AI-Powered Recommendations */}
      {mlRecs && mlRecs.cases.length > 0 && (
        <div className="glass-card rounded-2xl p-6 border border-indigo-500/20 bg-indigo-500/5 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <h2 className="text-[15px] font-semibold text-foreground">AI Recommended Case Studies</h2>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300">
              {mlRecs.user_difficulty}
            </span>
          </div>

          {mlRecs.weak_areas.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              <span className="text-[12px] text-muted-foreground">Focus areas:</span>
              {mlRecs.weak_areas.map((area, i) => (
                <span key={i} className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300">
                  {area}
                </span>
              ))}
            </div>
          )}

          <div className="space-y-2">
            {mlRecs.cases.map((rec, i) => (
              <Link
                key={rec.case_id}
                href={`/simulation/${rec.case_id}`}
                className="flex items-center gap-4 p-4 rounded-xl border border-border hover:bg-accent/50 transition-colors group"
              >
                <div className="w-8 h-8 rounded-lg bg-indigo-500/15 flex items-center justify-center text-[12px] font-semibold text-indigo-300 flex-shrink-0">
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-[14px] font-medium text-foreground truncate">{rec.title}</h4>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium flex-shrink-0 ${
                      rec.category === 'ITR' ? 'bg-primary/15 text-primary' :
                      rec.category === 'GST' ? 'bg-cyan-500/15 text-cyan-400' :
                      'bg-secondary text-muted-foreground'
                    }`}>
                      {rec.category}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-secondary text-muted-foreground flex-shrink-0">
                      T{rec.tier}
                    </span>
                  </div>
                  <p className="text-[12px] text-muted-foreground mt-1 truncate">{rec.reason}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {rec.estimated_time_min} min
                    </span>
                    <span className="text-[11px] text-indigo-300 flex items-center gap-1">
                      <Target className="w-3 h-3" /> {Math.round(rec.match_score * 100)}% match
                    </span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors flex-shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Tier Cards */}
      <div className="space-y-4">
        {tiers.map(tierInfo => {
          const tierCases = casesByTier(tierInfo.tier);
          const progress = tierProgress(tierInfo.tier);
          const isExpanded = expandedTier === tierInfo.tier;
          const prevTierComplete = tierInfo.tier === 1 ||
            tierProgress(tierInfo.tier - 1).completed > 0;

          return (
            <div key={tierInfo.tier} className="glass-card rounded-2xl overflow-hidden">
              {/* Tier Header */}
              <button
                onClick={() => setExpandedTier(isExpanded ? null : tierInfo.tier)}
                className="w-full p-5 flex items-center gap-4 hover:bg-accent/50 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-secondary border border-border flex items-center justify-center text-[15px] font-semibold text-foreground flex-shrink-0">
                  {tierInfo.tier}
                </div>
                <div className="flex-1 text-left">
                  <div className="flex items-center gap-3">
                    <h3 className="text-[15px] font-semibold text-foreground">{tierInfo.label}</h3>
                    {!prevTierComplete && (
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-secondary text-muted-foreground flex items-center gap-1">
                        <Lock className="w-3 h-3" /> Locked
                      </span>
                    )}
                  </div>
                  <p className="text-[13px] text-muted-foreground mt-0.5">{tierInfo.description}</p>
                </div>
                <div className="flex items-center gap-4 flex-shrink-0">
                  <div className="text-right">
                    <div className="text-[14px] font-medium tabular-nums text-foreground">
                      {progress.completed}/{progress.total}
                    </div>
                    <div className="text-[11px] text-muted-foreground">completed</div>
                  </div>
                  <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                </div>
              </button>

              {/* Expanded Case List */}
              {isExpanded && (
                <div className="border-t border-border p-4 space-y-2">
                  {tierCases.length === 0 ? (
                    <div className="text-center py-8 text-[13px] text-muted-foreground">
                      No cases available for this tier yet.
                    </div>
                  ) : (
                    tierCases.map(cs => {
                      const isCompleted = cs.attempt?.status === 'SUBMITTED';
                      const isInProgress = cs.attempt?.status === 'IN_PROGRESS';
                      const isLocked = !prevTierComplete && !isCompleted && !isInProgress;

                      return (
                        <div
                          key={cs.id}
                          className={`flex items-center gap-4 p-4 rounded-xl border transition-colors ${
                            isLocked
                              ? 'border-border opacity-50'
                              : 'border-border hover:bg-accent/50'
                          }`}
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h4 className="text-[14px] font-medium text-foreground">{cs.title}</h4>
                              <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                                cs.category === 'ITR' ? 'bg-primary/15 text-primary' :
                                cs.category === 'GST' ? 'bg-cyan-500/15 text-cyan-400' :
                                'bg-secondary text-muted-foreground'
                              }`}>
                                {cs.category}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 mt-1">
                              <span className="text-[12px] text-muted-foreground flex items-center gap-1">
                                <Clock className="w-3 h-3" /> {cs.estimatedTime} min
                              </span>
                              {isCompleted && (
                                <span className="text-[12px] text-primary flex items-center gap-1">
                                  <CheckCircle className="w-3 h-3" /> Score: {cs.attempt?.score?.toFixed(0)}%
                                </span>
                              )}
                              {isInProgress && (
                                <span className="text-[12px] text-muted-foreground flex items-center gap-1">
                                  <Clock className="w-3 h-3" /> In progress
                                </span>
                              )}
                            </div>
                          </div>

                          {isLocked ? (
                            <div className="flex items-center gap-2 text-[12px] text-muted-foreground px-4 py-2">
                              <Lock className="w-4 h-4" /> Complete previous tier
                            </div>
                          ) : (
                            <Link
                              href={`/simulation/${cs.id}`}
                              className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg text-[13px] font-medium transition-colors"
                            >
                              {isCompleted ? 'Review' : isInProgress ? 'Continue' : 'Start'}
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
