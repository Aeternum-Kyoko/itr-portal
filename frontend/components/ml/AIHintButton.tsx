'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Lightbulb, Loader2, X } from 'lucide-react';
import { useGenerateHint } from '@/lib/queries/useML';

export function AIHintButton({
  wizardStep,
  caseId,
  currentData,
}: {
  wizardStep: string;
  caseId: string;
  currentData: Record<string, unknown>;
}) {
  const [showHint, setShowHint] = useState(false);
  const mutation = useGenerateHint();

  const handleGetHint = () => {
    setShowHint(true);
    mutation.mutate({ wizardStep, caseId, currentData });
  };

  return (
    <div>
      <Button
        variant="outline"
        size="sm"
        onClick={handleGetHint}
        disabled={mutation.isPending}
        className="gap-2"
      >
        {mutation.isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Lightbulb className="h-4 w-4 text-yellow-500" />
        )}
        AI Hint
      </Button>

      {showHint && mutation.data && (
        <div className="mt-2 p-3 rounded-lg bg-yellow-50 border border-yellow-200 dark:bg-yellow-950/20 dark:border-yellow-900">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm text-yellow-900 dark:text-yellow-100">
              {mutation.data.data?.hint || 'No hint available.'}
            </p>
            <button onClick={() => setShowHint(false)} className="shrink-0">
              <X className="h-4 w-4 text-yellow-600" />
            </button>
          </div>
          <p className="text-xs text-yellow-600 mt-1">Source: {mutation.data.data?.source || 'fallback'}</p>
        </div>
      )}
    </div>
  );
}
