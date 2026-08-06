'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useClusters } from '@/lib/queries/useML';
import { Loader2, Users } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = ['#3b82f6', '#22c55e', '#eab308', '#a855f7', '#f97316', '#ef4444', '#06b6d4'];

export function ClusterDistribution() {
  const { data, isLoading } = useClusters();

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  const clusters = data?.data?.clusters ?? [];
  const totalUsers = data?.data?.total_users ?? 0;

  const chartData = clusters.map((c: { cluster_id: number; label: string; user_count: number }) => ({
    name: c.label,
    value: c.user_count,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Users className="h-4 w-4" />
          Student Clusters
          <span className="text-xs text-muted-foreground font-normal">({totalUsers} total)</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <p className="text-sm text-muted-foreground py-8 text-center">No cluster data available.</p>
        ) : (
          <>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                  {chartData.map((_: unknown, idx: number) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {clusters.map((c: { cluster_id: number; label: string; description: string; user_count: number; avg_score: number; characteristics: { learning_style: string } }) => (
                <div key={c.cluster_id} className="flex items-center justify-between text-sm border-b pb-2">
                  <div>
                    <span className="font-medium">{c.label}</span>
                    <span className="text-xs text-muted-foreground ml-2">{c.description}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span>{c.user_count} users</span>
                    <span>Avg: {Math.round(c.avg_score)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
