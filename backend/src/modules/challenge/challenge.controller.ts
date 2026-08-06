import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import { sendSuccess } from '../../utils/response.utils';
import { challengeService } from './challenge.service';

export class ChallengeController {
  async getToday(_req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const challenge = await challengeService.getTodayChallenge();
      sendSuccess(res, challenge, "Today's challenge");
    } catch (err) { next(err); }
  }

  async getHistory(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const history = await challengeService.getChallengeHistory(limit);
      sendSuccess(res, history, 'Challenge history retrieved');
    } catch (err) { next(err); }
  }

  async submit(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { challengeId, score, timeTakenSec } = req.body;
      const attempt = await challengeService.submitChallengeAttempt(req.user!.userId, challengeId, score, timeTakenSec);
      sendSuccess(res, attempt, 'Challenge attempt submitted');
    } catch (err) { next(err); }
  }

  async myHistory(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const history = await challengeService.getUserChallengeHistory(req.user!.userId);
      sendSuccess(res, history, 'Your challenge history');
    } catch (err) { next(err); }
  }

  async leaderboard(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const leaderboard = await challengeService.getChallengeLeaderboard(req.params.id);
      sendSuccess(res, leaderboard, 'Challenge leaderboard');
    } catch (err) { next(err); }
  }
}

export const challengeController = new ChallengeController();
