'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, Sparkles, Check, X, FileText, ClipboardList } from 'lucide-react';
import { useGenerateQuiz, useAIContent, useApproveContent, useRejectContent } from '@/lib/queries/useML';

export function AIContentStudio() {
  const [module, setModule] = useState('ITR');
  const [count, setCount] = useState(5);
  const [difficulty, setDifficulty] = useState('BEGINNER');
  const [generated, setGenerated] = useState<unknown[]>([]);

  const generateMutation = useGenerateQuiz();
  const { data: pendingData, isLoading: pendingLoading } = useAIContent('PENDING');
  const approveMutation = useApproveContent();
  const rejectMutation = useRejectContent();

  const handleGenerate = () => {
    generateMutation.mutate(
      { module, count, difficulty },
      {
        onSuccess: (res) => {
          setGenerated(res?.questions ?? []);
        },
      }
    );
  };

  const pendingItems = pendingData?.data?.items ?? [];

  return (
    <div className="space-y-6">
      {/* Generation Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-purple-500" />
            AI Content Generation
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Module</label>
              <select
                value={module}
                onChange={(e) => setModule(e.target.value)}
                className="border rounded-md px-3 py-1.5 text-sm bg-background"
              >
                <option value="ITR">ITR</option>
                <option value="GST">GST</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="border rounded-md px-3 py-1.5 text-sm bg-background"
              >
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Count</label>
              <select
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="border rounded-md px-3 py-1.5 text-sm bg-background"
              >
                <option value={3}>3</option>
                <option value={5}>5</option>
                <option value={10}>10</option>
              </select>
            </div>
            <div className="flex items-end">
              <Button onClick={handleGenerate} disabled={generateMutation.isPending} className="gap-2">
                {generateMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Generate
              </Button>
            </div>
          </div>

          {/* Generated Questions Preview */}
          {generated.length > 0 && (
            <div className="space-y-3 mt-4">
              <h4 className="text-sm font-medium">Generated Questions ({generated.length})</h4>
              {generated.map((q: any, idx: number) => (
                <div key={idx} className="border rounded-lg p-3 space-y-2">
                  <p className="text-sm font-medium">{idx + 1}. {q.question as string}</p>
                  <div className="grid grid-cols-2 gap-1 text-xs">
                    {(q.options as string[]).map((opt: string, i: number) => (
                      <div key={i} className={`px-2 py-1 rounded ${i === q.correct_answer ? 'bg-green-100 dark:bg-green-900/30 font-medium' : 'bg-muted'}`}>
                        {String.fromCharCode(65 + i)}. {opt}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">Explanation: {q.explanation as string}</p>
                  <Badge variant="outline" className="text-xs">Source: {q.source as string}</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Pending Approval Queue */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">Pending Approval Queue</CardTitle>
        </CardHeader>
        <CardContent>
          {pendingLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : pendingItems.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">No items pending approval.</p>
          ) : (
            <div className="space-y-3">
              {pendingItems.map((item: any) => (
                <div key={item.id as string} className="border rounded-lg p-3 flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      {item.type === 'QUIZ_QUESTION' ? (
                        <FileText className="h-4 w-4 text-blue-500" />
                      ) : (
                        <ClipboardList className="h-4 w-4 text-purple-500" />
                      )}
                      <span className="text-sm font-medium">{item.type as string}</span>
                      <Badge variant="secondary" className="text-xs">{item.sourceModel as string}</Badge>
                    </div>
                    <pre className="text-xs text-muted-foreground overflow-auto max-h-32">
                      {JSON.stringify(item.content, null, 2)}
                    </pre>
                  </div>
                  <div className="flex flex-col gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="default"
                      className="bg-green-500 text-white hover:bg-green-500/80 gap-1"
                      onClick={() => approveMutation.mutate(item.id as string)}
                      disabled={approveMutation.isPending}
                    >
                      <Check className="h-4 w-4" /> Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => rejectMutation.mutate(item.id as string)}
                      disabled={rejectMutation.isPending}
                      className="gap-1"
                    >
                      <X className="h-4 w-4" /> Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
