import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { sendSuccess } from '../utils/response.utils';
import { reportService } from '../services/report.service';

export class ReportController {
  async generate(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { attemptId } = req.body;
      const url = await reportService.generateReport(req.user!.userId, attemptId);
      sendSuccess(res, { url }, 'Report generated', 201);
    } catch (err) { next(err); }
  }

  async myReports(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const reports = await reportService.getUserReports(req.user!.userId);
      sendSuccess(res, reports);
    } catch (err) { next(err); }
  }
}

export const reportController = new ReportController();
