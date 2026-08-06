import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt.utils';
import { sendError } from '../utils/response.utils';
import prisma from '../config/database';

export interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    email: string;
    role: string;
  };
}

export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const cookieToken = req.cookies?.accessToken;
    const token = cookieToken || (authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null);
    if (!token) {
      sendError(res, 'No token provided', 401);
      return;
    }

    const payload = verifyAccessToken(token);

    // Verify user still exists
    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user) {
      sendError(res, 'User not found', 401);
      return;
    }

    req.user = { userId: payload.userId, email: payload.email, role: payload.role };
    next();
  } catch {
    sendError(res, 'Invalid or expired token', 401);
  }
};
