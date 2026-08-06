'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useInsights } from '@/lib/queries/useML';
import { Loader2, Sparkles, Users, TrendingUp } from 'lucide-react';

export function LearningStyleCard() {
  const { data, isLoading } = useInsights();

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  const insights = data?.data;
  if (!insights) return null;

  const clusterLabel = insights.cluster_label || 'Unknown';
  const learningStyle = insights.learning_style || 'unknown';
  const preferredType = insights.preferred_content_type || 'balanced';
  const suggestions = insights.similar_user_suggestions ?? [];
  const weekly = insights.weekly_report ?? {};

  const styleLabels: Record<string, string> = {
    structured: 'Structured Learner',
    balanced: 'Balanced Learner',
    'self-directed': 'Self-Directed Learner',
    specialized: 'Specialized Learner',
    'needs-support': 'Needs Support',
    expert: 'Expert Learner',
    unknown: 'Building Profile',
  };

  const prefLabels: Record<string, string> = {
    'practice-cases': 'Practice Cases',
    quizzes: 'Interactive Quizzes',
    balanced: 'Balanced Mix',
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-purple-500" />
          Your Learning Style
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-lg font-semibold">{styleLabels[learningStyle] || learningStyle}</p>
          <p className="text-xs text-muted-foreground">Cluster: {clusterLabel}</p>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-xs text-muted-foreground">Preferred Content</p>
            <p className="font-medium">{prefLabels[preferredType] || preferredType}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Weekly Cases</p>
            <p className="font-medium">{weekly.cases_completed ?? 0}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Weekly Avg Score</p>
            <p className="font-medium">{Math.round(weekly.avg_score ?? 0)}%</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Streak</p>
            <p className="font-medium">{weekly.streak_days ?? 0} days</p>
          </div>
        </div>

        {suggestions.length > 0 && (
          <div className="pt-2 border-t">
            <p className="text-xs font-medium flex items-center gap-1 mb-2">
              <Users className="h-3 w-3" /> Similar learners also did:
            </p>
            {suggestions.slice(0, 3).map((s: { suggestion: string; user_id: string }, i: number) => (
              <p key={i} className="text-xs text-muted-foreground flex items-start gap-1">
                <TrendingUp className="h-3 w-3 mt-0.5 shrink-0" />
                {s.suggestion}
              </p>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
