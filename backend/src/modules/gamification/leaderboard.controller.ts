import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.middleware';
import { sendSuccess } from '../../utils/response.utils';
import { gamificationService, getTierFromXP } from './gamification.service';
import { certificateService } from './certificate.service';
import prisma from '../../config/database';

export class LeaderboardController {
  async getLeaderboard(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const users = await gamificationService.getLeaderboard(limit);
      const ranked = users.map((u, i) => ({ ...u, rank: i + 1, tier: getTierFromXP(u.xp).currentTier }));
      sendSuccess(res, ranked, 'Leaderboard retrieved');
    } catch (err) { next(err); }
  }

  async getSeasonRankings(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const rankings = await gamificationService.getSeasonRankings(req.params.seasonId, limit);
      sendSuccess(res, rankings, 'Season rankings retrieved');
    } catch (err) { next(err); }
  }

  async getMySeasonRank(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const rank = await gamificationService.getUserSeasonRank(req.user!.userId, req.params.seasonId);
      sendSuccess(res, rank, 'Your season rank retrieved');
    } catch (err) { next(err); }
  }

  async getActiveSeason(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const season = await gamificationService.getActiveSeason();
      sendSuccess(res, season, 'Active season retrieved');
    } catch (err) { next(err); }
  }

  async getStreakCalendar(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const days = parseInt(req.query.days as string) || 30;
      const calendar = await gamificationService.getStreakCalendar(req.user!.userId, days);
      sendSuccess(res, calendar, 'Streak calendar retrieved');
    } catch (err) { next(err); }
  }

  async getMyTier(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const user = await prisma.user.findUnique({ where: { id: req.user!.userId }, select: { xp: true, level: true, streak: true } });
      if (!user) return res.status(404).json({ success: false, message: 'User not found' });
      const tierInfo = { ...getTierFromXP(user.xp), streak: user.streak, level: user.level, xp: user.xp };
      sendSuccess(res, tierInfo, 'Tier info retrieved');
    } catch (err) { next(err); }
  }

  async getMyCertificates(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const certs = await certificateService.getUserCertificates(req.user!.userId);
      sendSuccess(res, certs, 'Certificates retrieved');
    } catch (err) { next(err); }
  }

  async verifyCertificate(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const cert = await certificateService.verifyCertificate(req.params.certNumber);
      if (!cert) return res.status(404).json({ success: false, message: 'Certificate not found' });
      sendSuccess(res, cert, 'Certificate verified');
    } catch (err) { next(err); }
  }
}

export const leaderboardController = new LeaderboardController();
