'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useExamReadiness } from '@/lib/queries/useML';
import { Loader2, GraduationCap } from 'lucide-react';

export function ExamReadinessGauge() {
  const { data, isLoading } = useExamReadiness();

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  const score = data?.data?.overall_score ?? 0;
  const confidence = data?.data?.confidence ?? 0;
  const recommendation = data?.data?.recommendation ?? '';
  const skills = data?.data?.skill_breakdown ?? [];

  const circumference = 2 * Math.PI * 60;
  const offset = circumference - (score / 100) * circumference;

  const color = score >= 80 ? '#22c55e' : score >= 60 ? '#eab308' : score >= 40 ? '#f97316' : '#ef4444';

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Exam Readiness</CardTitle>
        <GraduationCap className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center">
          <div className="relative w-[160px] h-[160px]">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 140 140">
              <circle cx="70" cy="70" r="60" fill="none" stroke="hsl(var(--muted))" strokeWidth="10" />
              <circle
                cx="70" cy="70" r="60" fill="none" stroke={color} strokeWidth="10"
                strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold" style={{ color }}>{Math.round(score)}</span>
              <span className="text-xs text-muted-foreground">out of 100</span>
            </div>
          </div>
        </div>
        <div className="mt-3 text-center">
          <p className="text-xs text-muted-foreground">Confidence: {Math.round(confidence * 100)}%</p>
          <p className="mt-2 text-sm text-muted-foreground">{recommendation}</p>
        </div>
        {skills.length > 0 && (
          <div className="mt-4 space-y-2">
            {skills.map((skill: { name: string; current_level: number; trend: string }) => (
              <div key={skill.name} className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{skill.name}</span>
                <div className="flex items-center gap-2">
                  <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${skill.current_level}%`, backgroundColor: color }}
                    />
                  </div>
                  <span className="w-8 text-right">{Math.round(skill.current_level)}</span>
                  {skill.trend === 'improving' && <span className="text-green-500">↑</span>}
                  {skill.trend === 'declining' && <span className="text-red-500">↓</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
