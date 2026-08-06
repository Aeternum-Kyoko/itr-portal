import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { mlApi } from '../api';

// ─── Adaptive ────────────────────────────────────────────────────────────────

export function useRecommendedDifficulty() {
  return useQuery({
    queryKey: ['ml', 'difficulty'],
    queryFn: async () => (await mlApi.getDifficulty()).data,
    staleTime: 5 * 60 * 1000,
  });
}

export function useNextCases(limit = 5) {
  return useQuery({
    queryKey: ['ml', 'next-cases', limit],
    queryFn: async () => (await mlApi.getNextCases(limit)).data,
    staleTime: 5 * 60 * 1000,
  });
}

export function useSimulationCases(limit = 5) {
  return useQuery({
    queryKey: ['ml', 'simulation-cases', limit],
    queryFn: async () => (await mlApi.getSimulationCases(limit)).data,
    staleTime: 5 * 60 * 1000,
  });
}

export function usePersonalizedPath(steps = 10) {
  return useQuery({
    queryKey: ['ml', 'learning-path', steps],
    queryFn: async () => (await mlApi.getLearningPath(steps)).data,
    staleTime: 10 * 60 * 1000,
  });
}

export function useSubmitFeedback() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: { recommendationType: string; itemId: string; rating: number; comment?: string }) =>
      (await mlApi.submitFeedback(data)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['ml'] }),
  });
}

// ─── Prediction ──────────────────────────────────────────────────────────────

export function usePredictedScore(caseId: string | undefined) {
  return useQuery({
    queryKey: ['ml', 'score-prediction', caseId],
    queryFn: async () => (await mlApi.getScorePrediction(caseId!)).data,
    enabled: !!caseId,
    staleTime: 5 * 60 * 1000,
  });
}

export function useExamReadiness() {
  return useQuery({
    queryKey: ['ml', 'exam-readiness'],
    queryFn: async () => (await mlApi.getExamReadiness()).data,
    staleTime: 5 * 60 * 1000,
  });
}

export function useWeakAreas() {
  return useQuery({
    queryKey: ['ml', 'weak-areas'],
    queryFn: async () => (await mlApi.getWeakAreas()).data,
    staleTime: 5 * 60 * 1000,
  });
}

export function useForecast(days = 30) {
  return useQuery({
    queryKey: ['ml', 'forecast', days],
    queryFn: async () => (await mlApi.getForecast(days)).data,
    staleTime: 10 * 60 * 1000,
  });
}

// ─── AI Content ──────────────────────────────────────────────────────────────

export function useGenerateQuiz() {
  return useMutation({
    mutationFn: async (data: { module?: string; category?: string; count?: number; difficulty?: string; useLlm?: boolean }) =>
      (await mlApi.generateQuiz(data)).data,
  });
}

export function useGenerateCase() {
  return useMutation({
    mutationFn: async (data: { baseCaseId?: string; module?: string; difficulty?: string; count?: number; useLlm?: boolean }) =>
      (await mlApi.generateCase(data)).data,
  });
}

export function useGenerateHint() {
  return useMutation({
    mutationFn: async (data: { wizardStep: string; caseId: string; currentData: Record<string, unknown>; useLlm?: boolean }) =>
      (await mlApi.generateHint(data)).data,
  });
}

export function useAIContent(status = 'PENDING') {
  return useQuery({
    queryKey: ['ml', 'ai-content', status],
    queryFn: async () => (await mlApi.getAIContent(status)).data,
    staleTime: 30 * 1000,
  });
}

export function useApproveContent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => (await mlApi.approveContent(id)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['ml', 'ai-content'] }),
  });
}

export function useRejectContent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => (await mlApi.rejectContent(id)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['ml', 'ai-content'] }),
  });
}

// ─── Analytics ───────────────────────────────────────────────────────────────

export function useClusters() {
  return useQuery({
    queryKey: ['ml', 'clusters'],
    queryFn: async () => (await mlApi.getClusters()).data,
    staleTime: 10 * 60 * 1000,
  });
}

export function useAtRisk() {
  return useQuery({
    queryKey: ['ml', 'at-risk'],
    queryFn: async () => (await mlApi.getAtRisk()).data,
    staleTime: 5 * 60 * 1000,
  });
}

export function useUserCluster() {
  return useQuery({
    queryKey: ['ml', 'user-cluster'],
    queryFn: async () => (await mlApi.getUserCluster()).data,
    staleTime: 10 * 60 * 1000,
  });
}

export function useInsights() {
  return useQuery({
    queryKey: ['ml', 'insights'],
    queryFn: async () => (await mlApi.getInsights()).data,
    staleTime: 5 * 60 * 1000,
  });
}

export function useContentEffectiveness() {
  return useQuery({
    queryKey: ['ml', 'content-effectiveness'],
    queryFn: async () => (await mlApi.getContentEffectiveness()).data,
    staleTime: 10 * 60 * 1000,
  });
}

export function usePlatformTrends() {
  return useQuery({
    queryKey: ['ml', 'platform-trends'],
    queryFn: async () => (await mlApi.getPlatformTrends()).data,
    staleTime: 10 * 60 * 1000,
  });
}

export function useRetrainClusters() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => (await mlApi.retrainClusters()).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['ml', 'clusters'] }),
  });
}
