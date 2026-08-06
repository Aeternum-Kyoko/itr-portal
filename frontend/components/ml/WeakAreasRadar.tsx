'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useWeakAreas } from '@/lib/queries/useML';
import { Loader2, AlertCircle, TrendingDown, TrendingUp } from 'lucide-react';

export function WeakAreasRadar() {
  const { data, isLoading } = useWeakAreas();

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  const weakAreas = data?.data?.weak_areas ?? [];
  const strongest = data?.data?.strongest_area ?? 'N/A';

  if (weakAreas.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Weak Areas</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Complete more practice cases to identify your weak areas.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium">Areas to Improve</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {weakAreas.map((area: { area: string; current_level: number; trend: string; recommended_action: string }, idx: number) => {
          const color = area.current_level < 40 ? '#ef4444' : area.current_level < 60 ? '#f97316' : '#eab308';
          return (
            <div key={area.area} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{idx + 1}. {area.area}</span>
                  {area.trend === 'declining' && <TrendingDown className="h-3 w-3 text-red-500" />}
                  {area.trend === 'improving' && <TrendingUp className="h-3 w-3 text-green-500" />}
                </div>
                <span className="text-muted-foreground">{Math.round(area.current_level)}%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all" style={{ width: `${area.current_level}%`, backgroundColor: color }} />
              </div>
              <p className="text-xs text-muted-foreground">{area.recommended_action}</p>
            </div>
          );
        })}
        <div className="pt-2 border-t">
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-green-600">Strongest area:</span> {strongest}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
