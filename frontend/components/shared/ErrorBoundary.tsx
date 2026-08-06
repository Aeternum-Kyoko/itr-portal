'use client';

import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ErrorBoundaryFallbackProps {
  error?: Error;
  reset?: () => void;
  message?: string;
}

export function ErrorBoundaryFallback({ error, reset, message }: ErrorBoundaryFallbackProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
        <AlertCircle className="w-8 h-8 text-destructive" />
      </div>
      <h3 className="text-lg font-semibold">Something went wrong</h3>
      <p className="text-sm text-muted-foreground mt-1 max-w-sm">
        {message || error?.message || 'An unexpected error occurred. Please try again.'}
      </p>
      {reset && (
        <Button onClick={reset} variant="outline" className="mt-4 gap-2">
          <RefreshCw className="w-4 h-4" /> Try again
        </Button>
      )}
    </div>
  );
}
