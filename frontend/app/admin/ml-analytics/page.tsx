'use client';

import { ClusterDistribution } from '@/components/ml/ClusterDistribution';
import { AtRiskTable } from '@/components/ml/AtRiskTable';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { usePlatformTrends, useContentEffectiveness } from '@/lib/queries/useML';
import { Loader2, TrendingUp, BarChart3 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar } from 'recharts';

export default function AdminAnalyticsPage() {
  const { data: trendsData, isLoading: trendsLoading } = usePlatformTrends();
  const { data: effectivenessData, isLoading: effLoading } = useContentEffectiveness();

  const trends = trendsData?.data?.trends ?? [];
  const itrAvg = trendsData?.data?.itr_avg ?? 0;
  const gstAvg = trendsData?.data?.gst_avg ?? 0;
  const quizAvg = trendsData?.data?.quiz_avg ?? 0;

  const effectiveness = effectivenessData?.data?.items ?? [];

  return (
    <div className="container mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">ML Analytics Dashboard</h1>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground">ITR Avg Score</p>
            <p className="text-2xl font-bold">{Math.round(itrAvg)}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground">GST Avg Score</p>
            <p className="text-2xl font-bold">{Math.round(gstAvg)}%</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs text-muted-foreground">Quiz Avg Score</p>
            <p className="text-2xl font-bold">{Math.round(quizAvg)}%</p>
          </CardContent>
        </Card>
      </div>

      {/* Clusters + At-Risk */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ClusterDistribution />
        <AtRiskTable />
      </div>

      {/* Platform Trends Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Platform Learning Trends (30 days)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {trendsLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : trends.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">No trend data available.</p>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={trends.map((t: { date: string; avg_score: number; attempts: number }) => ({ date: t.date.slice(5), score: t.avg_score, attempts: t.attempts }))}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 10 }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ borderRadius: '8px' }} />
                <Line yAxisId="left" type="monotone" dataKey="score" stroke="#3b82f6" strokeWidth={2} name="Avg Score" />
                <Line yAxisId="right" type="monotone" dataKey="attempts" stroke="#a855f7" strokeWidth={2} name="Attempts" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Content Effectiveness */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Content Effectiveness
          </CardTitle>
        </CardHeader>
        <CardContent>
          {effLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : effectiveness.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">No content effectiveness data available.</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={effectiveness.slice(0, 15).map((e: { title: string; engagement_score: number; avg_score: number }) => ({ name: e.title.slice(0, 20), engagement: e.engagement_score, avgScore: e.avg_score }))}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="name" tick={{ fontSize: 9 }} angle={-30} textAnchor="end" height={60} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ borderRadius: '8px' }} />
                <Bar dataKey="engagement" fill="#3b82f6" name="Engagement" radius={[4, 4, 0, 0]} />
                <Bar dataKey="avgScore" fill="#22c55e" name="Avg Score" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
