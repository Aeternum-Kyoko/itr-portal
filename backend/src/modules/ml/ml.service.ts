/**
 * ML Service — HTTP client to Python FastAPI ML microservice.
 * All ML requests are proxied through Express for authentication and graceful degradation.
 */

import { logger } from '../../utils/logger.utils';

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

async function mlFetch<T = unknown>(path: string, options?: { method?: string; body?: unknown; timeout?: number }): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options?.timeout || 30000);
  try {
    const res = await fetch(`${ML_SERVICE_URL}${path}`, {
      method: options?.method || 'GET',
      headers: { 'Content-Type': 'application/json' },
      body: options?.body ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`ML service returned ${res.status}`);
    return await res.json() as T;
  } finally {
    clearTimeout(timeout);
  }
}

export class MLService {
  /**
   * Check if the ML service is healthy.
   */
  async checkHealth(): Promise<boolean> {
    try {
      const data = await mlFetch<{ status: string }>('/health', { timeout: 5000 });
      return data.status === 'ok' || data.status === 'degraded';
    } catch {
      return false;
    }
  }

  // ─── Adaptive Learning ───────────────────────────────────────────────────

  async getDifficulty(userId: string) {
    try {
      return await mlFetch(`/adaptive/difficulty/${userId}`);
    } catch (err) {
      logger.warn(`ML service unavailable for difficulty: ${err}`);
      return this.fallbackDifficulty();
    }
  }

  async getNextCases(userId: string, limit = 5) {
    try {
      return await mlFetch(`/adaptive/next-cases/${userId}?limit=${limit}`);
    } catch (err) {
      logger.warn(`ML service unavailable for next-cases: ${err}`);
      return { cases: [], user_difficulty: 'BEGINNER' };
    }
  }

  async getSimulationCases(userId: string, limit = 5) {
    try {
      return await mlFetch(`/adaptive/simulation-cases/${userId}?limit=${limit}`);
    } catch (err) {
      logger.warn(`ML service unavailable for simulation-cases: ${err}`);
      return { cases: [], user_difficulty: 'BEGINNER', highest_completed_tier: 0, weak_areas: [] };
    }
  }

  async getLearningPath(userId: string, steps = 10) {
    try {
      return await mlFetch(`/adaptive/learning-path/${userId}?steps=${steps}`);
    } catch (err) {
      logger.warn(`ML service unavailable for learning-path: ${err}`);
      return { steps: [], focus_areas: [], estimated_total_hours: 0 };
    }
  }

  async submitFeedback(data: { userId: string; recommendationType: string; itemId: string; rating: number; comment?: string }) {
    try {
      return await mlFetch('/adaptive/feedback', { method: 'POST', body: data });
    } catch (err) {
      logger.warn(`ML service unavailable for feedback: ${err}`);
      return { status: 'ok', message: 'Feedback recorded (ML service offline)' };
    }
  }

  // ─── Performance Prediction ─────────────────────────────────────────────

  async getScorePrediction(userId: string, caseId: string) {
    try {
      return await mlFetch(`/prediction/score/${userId}/${caseId}`);
    } catch (err) {
      logger.warn(`ML service unavailable for score prediction: ${err}`);
      return this.fallbackScorePrediction();
    }
  }

  async getExamReadiness(userId: string) {
    try {
      return await mlFetch(`/prediction/exam-readiness/${userId}`);
    } catch (err) {
      logger.warn(`ML service unavailable for exam readiness: ${err}`);
      return this.fallbackExamReadiness();
    }
  }

  async getWeakAreas(userId: string) {
    try {
      return await mlFetch(`/prediction/weak-areas/${userId}`);
    } catch (err) {
      logger.warn(`ML service unavailable for weak areas: ${err}`);
      return { weak_areas: [], strongest_area: 'N/A' };
    }
  }

  async getForecast(userId: string, days = 30) {
    try {
      return await mlFetch(`/prediction/forecast/${userId}?days=${days}`);
    } catch (err) {
      logger.warn(`ML service unavailable for forecast: ${err}`);
      return { forecast: [], trend: 'stable' };
    }
  }

  async batchPredict(userId: string, caseIds: string[]) {
    try {
      return await mlFetch('/prediction/batch', { method: 'POST', body: { user_id: userId, case_ids: caseIds } });
    } catch (err) {
      logger.warn(`ML service unavailable for batch predict: ${err}`);
      return { predictions: [] };
    }
  }

  // ─── Content Generation ─────────────────────────────────────────────────

  async generateQuiz(params: { module?: string; category?: string; count?: number; difficulty?: string; useLlm?: boolean }) {
    try {
      return await mlFetch('/content/generate-quiz', {
        method: 'POST',
        body: {
          module: params.module || 'ITR',
          category: params.category,
          count: params.count || 5,
          difficulty: params.difficulty || 'BEGINNER',
          use_llm: params.useLlm || false,
        },
      });
    } catch (err) {
      logger.warn(`ML service unavailable for quiz generation: ${err}`);
      return { questions: [], source: 'unavailable' };
    }
  }

  async generateCase(params: { baseCaseId?: string; module?: string; difficulty?: string; count?: number; useLlm?: boolean }) {
    try {
      return await mlFetch('/content/generate-case', {
        method: 'POST',
        body: {
          base_case_id: params.baseCaseId,
          module: params.module || 'ITR',
          difficulty: params.difficulty || 'BEGINNER',
          count: params.count || 1,
          use_llm: params.useLlm || false,
        },
      });
    } catch (err) {
      logger.warn(`ML service unavailable for case generation: ${err}`);
      return { cases: [], source: 'unavailable' };
    }
  }

  async generateExplanation(params: { userId: string; attemptId: string; mistakeIndex?: number; useLlm?: boolean }) {
    try {
      return await mlFetch('/content/generate-explanation', {
        method: 'POST',
        body: {
          user_id: params.userId,
          attempt_id: params.attemptId,
          mistake_index: params.mistakeIndex || 0,
          use_llm: params.useLlm || false,
        },
      });
    } catch (err) {
      logger.warn(`ML service unavailable for explanation: ${err}`);
      return { explanation: 'Review the concept and try again.', personalized: false, source: 'fallback' };
    }
  }

  async generateHint(params: { wizardStep: string; caseId: string; userId: string; currentData: Record<string, unknown>; useLlm?: boolean }) {
    try {
      return await mlFetch('/content/generate-hint', {
        method: 'POST',
        body: {
          wizard_step: params.wizardStep,
          case_id: params.caseId,
          user_id: params.userId,
          current_data: params.currentData,
          use_llm: params.useLlm || false,
        },
      });
    } catch (err) {
      logger.warn(`ML service unavailable for hint: ${err}`);
      return { hint: 'Review the case requirements and check your inputs carefully.', step: params.wizardStep, source: 'fallback' };
    }
  }

  async getAIContent(status = 'PENDING', limit = 50) {
    try {
      return await mlFetch(`/content/ai-generated?status=${status}&limit=${limit}`);
    } catch (err) {
      logger.warn(`ML service unavailable for AI content list: ${err}`);
      return { items: [], total: 0 };
    }
  }

  async approveContent(contentId: string, adminId: string) {
    try {
      return await mlFetch(`/content/${contentId}/approve`, { method: 'POST', body: { admin_id: adminId } });
    } catch (err) {
      logger.warn(`ML service unavailable for approve: ${err}`);
      throw new Error('ML service unavailable');
    }
  }

  async rejectContent(contentId: string, adminId: string) {
    try {
      return await mlFetch(`/content/${contentId}/reject`, { method: 'POST', body: { admin_id: adminId } });
    } catch (err) {
      logger.warn(`ML service unavailable for reject: ${err}`);
      throw new Error('ML service unavailable');
    }
  }

  // ─── Analytics ──────────────────────────────────────────────────────────

  async getClusters() {
    try {
      return await mlFetch('/analytics/clusters');
    } catch (err) {
      logger.warn(`ML service unavailable for clusters: ${err}`);
      return { clusters: [], total_users: 0, model_version: 'unavailable' };
    }
  }

  async getAtRisk() {
    try {
      return await mlFetch('/analytics/at-risk');
    } catch (err) {
      logger.warn(`ML service unavailable for at-risk: ${err}`);
      return { at_risk_students: [], total_checked: 0 };
    }
  }

  async getUserCluster(userId: string) {
    try {
      return await mlFetch(`/analytics/user-cluster/${userId}`);
    } catch (err) {
      logger.warn(`ML service unavailable for user cluster: ${err}`);
      return { cluster_id: 0, cluster_label: 'Beginners', description: 'New user', similar_users: [], learning_style: 'structured' };
    }
  }

  async getInsights(userId: string) {
    try {
      return await mlFetch(`/analytics/insights/${userId}`);
    } catch (err) {
      logger.warn(`ML service unavailable for insights: ${err}`);
      return {
        cluster_label: 'Unknown',
        learning_style: 'unknown',
        preferred_content_type: 'balanced',
        similar_user_suggestions: [],
        weekly_report: { cases_completed: 0, avg_score: 0, xp_earned: 0, streak_days: 0, quiz_accuracy: 0 },
      };
    }
  }

  async getContentEffectiveness() {
    try {
      return await mlFetch('/analytics/content-effectiveness');
    } catch (err) {
      logger.warn(`ML service unavailable for content effectiveness: ${err}`);
      return { items: [] };
    }
  }

  async getPlatformTrends() {
    try {
      return await mlFetch('/analytics/platform-trends');
    } catch (err) {
      logger.warn(`ML service unavailable for platform trends: ${err}`);
      return { trends: [], itr_avg: 0, gst_avg: 0, quiz_avg: 0 };
    }
  }

  async retrainClusters() {
    try {
      return await mlFetch('/analytics/retrain-clusters', { method: 'POST' });
    } catch (err) {
      logger.warn(`ML service unavailable for retrain: ${err}`);
      throw new Error('ML service unavailable');
    }
  }

  // ─── Fallbacks ──────────────────────────────────────────────────────────

  private fallbackDifficulty() {
    return {
      recommended_difficulty: 'BEGINNER',
      confidence: 0.5,
      reason: 'ML service offline — defaulting to beginner',
      current_avg_score: 0,
      target_zone: '70-80%',
    };
  }

  private fallbackScorePrediction() {
    return {
      predicted_score: 50,
      confidence_interval: [25, 75],
      pass_probability: 0.5,
      estimated_time_min: 15,
      model_version: 'fallback',
    };
  }

  private fallbackExamReadiness() {
    return {
      overall_score: 0,
      confidence: 0,
      skill_breakdown: [],
      recommendation: 'ML service offline — complete practice cases to build your profile.',
    };
  }
}

export const mlService = new MLService();
