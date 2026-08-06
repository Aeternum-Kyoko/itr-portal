'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { usePersonalizedPath } from '@/lib/queries/useML';
import { Loader2, BookOpen, FileText, ClipboardList, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export function RecommendedPath() {
  const { data, isLoading } = usePersonalizedPath(10);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  const steps = data?.data?.steps ?? [];
  const focusAreas = data?.data?.focus_areas ?? [];
  const totalHours = data?.data?.estimated_total_hours ?? 0;

  if (steps.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Your Personalized Path</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Complete a few practice cases to get a personalized learning path.</p>
        </CardContent>
      </Card>
    );
  }

  const typeIcons = {
    CASE: ClipboardList,
    QUIZ: BookOpen,
    ARTICLE: FileText,
  };

  const typeColors = {
    CASE: 'bg-blue-500',
    QUIZ: 'bg-purple-500',
    ARTICLE: 'bg-green-500',
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">Your Personalized Learning Path</CardTitle>
          <span className="text-xs text-muted-foreground">~{totalHours}h total</span>
        </div>
        {focusAreas.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {focusAreas.map((area: string) => (
              <span key={area} className="text-xs bg-muted px-2 py-0.5 rounded-full">{area}</span>
            ))}
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {steps.map((step: { step: number; type: string; item_id: string; title: string; reason: string; estimated_time_min: number }, idx: number) => {
            const Icon = typeIcons[step.type as keyof typeof typeIcons] || FileText;
            const color = typeColors[step.type as keyof typeof typeColors] || 'bg-gray-500';
            return (
              <div key={step.step} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full ${color} flex items-center justify-center text-white text-xs font-bold`}>
                    {step.step}
                  </div>
                  {idx < steps.length - 1 && <div className="w-0.5 h-full bg-border flex-1 mt-1" />}
                </div>
                <div className="flex-1 pb-3">
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">{step.title}</span>
                    <span className="text-xs text-muted-foreground">· {step.estimated_time_min} min</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{step.reason}</p>
                  {step.type === 'CASE' && step.item_id !== 'auto' && (
                    <Link href={`/practice/${step.item_id}`} className="mt-1 inline-flex items-center gap-1 text-xs text-blue-500 hover:underline">
                      Start <ArrowRight className="h-3 w-3" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
