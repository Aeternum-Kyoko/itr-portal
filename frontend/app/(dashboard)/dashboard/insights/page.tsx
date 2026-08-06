'use client';

import dynamic from 'next/dynamic';
import { useNextCases } from '@/lib/queries/useML';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, ArrowRight, Sparkles } from 'lucide-react';
import Link from 'next/link';

// Lazy load heavy ML chart components
const ExamReadinessGauge = dynamic(() => import('@/components/ml/ExamReadinessGauge').then(m => m.ExamReadinessGauge), { ssr: false, loading: () => <div className="h-48 animate-pulse rounded-xl bg-secondary/40" /> });
const WeakAreasRadar = dynamic(() => import('@/components/ml/WeakAreasRadar').then(m => m.WeakAreasRadar), { ssr: false, loading: () => <div className="h-48 animate-pulse rounded-xl bg-secondary/40" /> });
const PerformanceForecast = dynamic(() => import('@/components/ml/PerformanceForecast').then(m => m.PerformanceForecast), { ssr: false, loading: () => <div className="h-48 animate-pulse rounded-xl bg-secondary/40" /> });
const RecommendedPath = dynamic(() => import('@/components/ml/RecommendedPath').then(m => m.RecommendedPath), { ssr: false, loading: () => <div className="h-48 animate-pulse rounded-xl bg-secondary/40" /> });
const LearningStyleCard = dynamic(() => import('@/components/ml/LearningStyleCard').then(m => m.LearningStyleCard), { ssr: false, loading: () => <div className="h-48 animate-pulse rounded-xl bg-secondary/40" /> });

export default function InsightsPage() {
  const { data: nextCasesData, isLoading: casesLoading } = useNextCases(5);
  const cases = nextCasesData?.data?.cases ?? [];
  const userDifficulty = nextCasesData?.data?.user_difficulty ?? 'BEGINNER';

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-purple-500" />
        <h1 className="text-2xl font-bold">Your Learning Insights</h1>
        <Badge variant="outline" className="ml-2">AI-Powered</Badge>
      </div>

      {/* Top Row: Readiness + Learning Style */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ExamReadinessGauge />
        <LearningStyleCard />
      </div>

      {/* Middle Row: Weak Areas + Forecast */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <WeakAreasRadar />
        <PerformanceForecast />
      </div>

      {/* Recommended Cases */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium">Recommended For You</CardTitle>
            <Badge variant="secondary">Personalized: {userDifficulty}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          {casesLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : cases.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">
              Complete a few practice cases to get personalized recommendations.
            </p>
          ) : (
            <div className="space-y-3">
              {cases.map((c: { case_id: string; title: string; category: string; difficulty: string; points: number; match_score: number; reason: string }) => (
                <Link
                  key={c.case_id}
                  href={`/practice/${c.case_id}`}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{c.title}</span>
                      <Badge variant="outline" className="text-xs">{c.difficulty}</Badge>
                      <Badge variant="secondary" className="text-xs">{c.category}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{c.reason}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground">{c.points} XP</span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Learning Path */}
      <RecommendedPath />
    </div>
  );
}
