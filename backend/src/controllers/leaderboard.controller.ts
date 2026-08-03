import { Request, Response, NextFunction } from 'express';
import { sendSuccess } from '../utils/response.utils';
import { gamificationService } from '../services/gamification.service';

export class LeaderboardController {
  async getLeaderboard(req: Request, res: Response, next: NextFunction) {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const users = await gamificationService.getLeaderboard(limit);
      const ranked = users.map((u, i) => ({ ...u, rank: i + 1 }));
      sendSuccess(res, ranked, 'Leaderboard retrieved');
    } catch (err) { next(err); }
  }
}

export const leaderboardController = new LeaderboardController();
