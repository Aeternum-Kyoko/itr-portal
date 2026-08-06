'use client';

import { AIContentStudio } from '@/components/ml/AIContentStudio';

export default function AIContentPage() {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">AI Content Studio</h1>
      <AIContentStudio />
    </div>
  );
}
