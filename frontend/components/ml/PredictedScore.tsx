'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { usePredictedScore } from '@/lib/queries/useML';
import { Loader2, Target, Clock, CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export function PredictedScore({ caseId }: { caseId: string }) {
  const { data, isLoading } = usePredictedScore(caseId);

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span>Predicting...</span>
      </div>
    );
  }

  const prediction = data?.data;
  if (!prediction) return null;

  const score = Math.round(prediction.predicted_score);
  const [ciLow, ciHigh] = prediction.confidence_interval || [0, 100];
  const passProb = Math.round((prediction.pass_probability || 0) * 100);
  const timeMin = prediction.estimated_time_min || 15;

  const scoreColor = score >= 70 ? 'text-green-600' : score >= 50 ? 'text-yellow-600' : 'text-red-600';

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <div className="flex items-center gap-1.5">
        <Target className="h-4 w-4 text-blue-500" />
        <span className="text-muted-foreground">Predicted:</span>
        <span className={`font-bold ${scoreColor}`}>{score}%</span>
        <span className="text-xs text-muted-foreground">({Math.round(ciLow)}-{Math.round(ciHigh)})</span>
      </div>
      <div className="flex items-center gap-1.5">
        <CheckCircle2 className="h-4 w-4 text-green-500" />
        <span className="text-muted-foreground">Pass:</span>
        <span className="font-medium">{passProb}%</span>
      </div>
      <div className="flex items-center gap-1.5">
        <Clock className="h-4 w-4 text-orange-500" />
        <span className="text-muted-foreground">Est:</span>
        <span className="font-medium">{timeMin} min</span>
      </div>
      <Badge variant={prediction.model_version === 'fallback' ? 'secondary' : 'outline'} className="text-xs">
        {prediction.model_version === 'fallback' ? 'AI Offline' : 'AI Powered'}
      </Badge>
    </div>
  );
}
