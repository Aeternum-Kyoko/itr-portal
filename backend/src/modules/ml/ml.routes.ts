import { Router } from 'express';
import { mlController } from './ml.controller';
import { authenticate } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { mlFeedbackSchema, mlBatchPredictSchema, mlGenerateQuizSchema, mlGenerateCaseSchema, mlGenerateExplanationSchema, mlGenerateHintSchema } from '../schemas';

const router = Router();

// All ML routes require authentication
router.use(authenticate);

// ─── Health ─────────────────────────────────────────────────────────────────
router.get('/health', mlController.checkHealth.bind(mlController));

// ─── Adaptive Learning ─────────────────────────────────────────────────────
router.get('/adaptive/difficulty', mlController.getDifficulty.bind(mlController));
router.get('/adaptive/next-cases', mlController.getNextCases.bind(mlController));
router.get('/adaptive/simulation-cases', mlController.getSimulationCases.bind(mlController));
router.get('/adaptive/learning-path', mlController.getLearningPath.bind(mlController));
router.post('/adaptive/feedback', validate(mlFeedbackSchema), mlController.submitFeedback.bind(mlController));

// ─── Performance Prediction ────────────────────────────────────────────────
router.get('/prediction/score/:caseId', mlController.getScorePrediction.bind(mlController));
router.get('/prediction/exam-readiness', mlController.getExamReadiness.bind(mlController));
router.get('/prediction/weak-areas', mlController.getWeakAreas.bind(mlController));
router.get('/prediction/forecast', mlController.getForecast.bind(mlController));
router.post('/prediction/batch', validate(mlBatchPredictSchema), mlController.batchPredict.bind(mlController));

// ─── Content Generation ────────────────────────────────────────────────────
router.post('/content/generate-quiz', validate(mlGenerateQuizSchema), mlController.generateQuiz.bind(mlController));
router.post('/content/generate-case', validate(mlGenerateCaseSchema), mlController.generateCase.bind(mlController));
router.post('/content/generate-explanation', validate(mlGenerateExplanationSchema), mlController.generateExplanation.bind(mlController));
router.post('/content/generate-hint', validate(mlGenerateHintSchema), mlController.generateHint.bind(mlController));
router.get('/content/ai-generated', mlController.getAIContent.bind(mlController));
router.post('/content/:id/approve', mlController.approveContent.bind(mlController));
router.post('/content/:id/reject', mlController.rejectContent.bind(mlController));

// ─── Analytics ─────────────────────────────────────────────────────────────
router.get('/analytics/clusters', mlController.getClusters.bind(mlController));
router.get('/analytics/at-risk', mlController.getAtRisk.bind(mlController));
router.get('/analytics/user-cluster', mlController.getUserCluster.bind(mlController));
router.get('/analytics/insights', mlController.getInsights.bind(mlController));
router.get('/analytics/content-effectiveness', mlController.getContentEffectiveness.bind(mlController));
router.get('/analytics/platform-trends', mlController.getPlatformTrends.bind(mlController));
router.post('/analytics/retrain-clusters', mlController.retrainClusters.bind(mlController));

export default router;
