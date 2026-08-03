import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';
import { sendSuccess, sendError } from '../utils/response.utils';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export class AuthController {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, name, password } = req.body;
      if (!email || !name || !password) return sendError(res, 'All fields required', 400);
      if (password.length < 8) return sendError(res, 'Password must be at least 8 characters', 400);
      const result = await authService.register(email, name, password);
      sendSuccess(res, result, 'Registration successful', 201);
    } catch (err) { next(err); }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body;
      if (!email || !password) return sendError(res, 'Email and password required', 400);
      const result = await authService.login(email, password);
      res.cookie('refreshToken', result.refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 7 * 24 * 60 * 60 * 1000 });
      sendSuccess(res, { user: result.user, accessToken: result.accessToken }, 'Login successful');
    } catch (err) { next(err); }
  }

  async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const token = req.cookies?.refreshToken || req.body?.refreshToken;
      if (!token) return sendError(res, 'Refresh token required', 401);
      const result = await authService.refreshTokens(token);
      sendSuccess(res, result, 'Tokens refreshed');
    } catch (err) { next(err); }
  }

  async logout(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const token = req.cookies?.refreshToken || req.body?.refreshToken;
      if (token) await authService.logout(token);
      res.clearCookie('refreshToken');
      sendSuccess(res, null, 'Logged out successfully');
    } catch (err) { next(err); }
  }

  async getMe(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const { prisma } = await import('../config/database');
      const user = await prisma.user.findUnique({
        where: { id: req.user!.userId },
        select: { id: true, email: true, name: true, role: true, xp: true, level: true, streak: true, avatarUrl: true, createdAt: true },
      });
      if (!user) return sendError(res, 'User not found', 404);
      sendSuccess(res, user);
    } catch (err) { next(err); }
  }
}

export const authController = new AuthController();
