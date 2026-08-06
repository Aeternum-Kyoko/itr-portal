'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAtRisk } from '@/lib/queries/useML';
import { Loader2, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export function AtRiskTable() {
  const { data, isLoading } = useAtRisk();

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  const students = data?.data?.at_risk_students ?? [];
  const totalChecked = data?.data?.total_checked ?? 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-orange-500" />
          At-Risk Students
          <span className="text-xs text-muted-foreground font-normal">
            ({students.length} flagged of {totalChecked})
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {students.length === 0 ? (
          <p className="text-sm text-muted-foreground py-8 text-center">No at-risk students detected.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs text-muted-foreground">
                  <th className="pb-2 pr-4">User ID</th>
                  <th className="pb-2 pr-4">Risk Score</th>
                  <th className="pb-2 pr-4">Last Active</th>
                  <th className="pb-2 pr-4">Risk Factors</th>
                  <th className="pb-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {students.slice(0, 20).map((s: { user_id: string; risk_score: number; risk_factors: string[]; last_active_days_ago: number; recommended_action: string }, idx: number) => (
                  <tr key={idx} className="border-b">
                    <td className="py-2 pr-4 font-mono text-xs">{s.user_id.slice(0, 8)}...</td>
                    <td className="py-2 pr-4">
                      <Badge variant={s.risk_score > 0.7 ? 'destructive' : s.risk_score > 0.5 ? 'warning' : 'secondary'}>
                        {Math.round(s.risk_score * 100)}%
                      </Badge>
                    </td>
                    <td className="py-2 pr-4 text-xs">{s.last_active_days_ago}d ago</td>
                    <td className="py-2 pr-4 text-xs text-muted-foreground">
                      {s.risk_factors.slice(0, 2).join(', ')}
                    </td>
                    <td className="py-2 text-xs text-muted-foreground">{s.recommended_action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
