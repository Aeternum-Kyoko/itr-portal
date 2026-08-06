import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { leaderboardController } from './leaderboard.controller';

const router = Router();

router.get('/', authenticate, leaderboardController.getLeaderboard.bind(leaderboardController));
router.get('/season/active', authenticate, leaderboardController.getActiveSeason.bind(leaderboardController));
router.get('/season/:seasonId/rankings', authenticate, leaderboardController.getSeasonRankings.bind(leaderboardController));
router.get('/season/:seasonId/my-rank', authenticate, leaderboardController.getMySeasonRank.bind(leaderboardController));
router.get('/streak-calendar', authenticate, leaderboardController.getStreakCalendar.bind(leaderboardController));
router.get('/my-tier', authenticate, leaderboardController.getMyTier.bind(leaderboardController));
router.get('/certificates', authenticate, leaderboardController.getMyCertificates.bind(leaderboardController));
router.get('/certificates/verify/:certNumber', authenticate, leaderboardController.verifyCertificate.bind(leaderboardController));

export default router;
