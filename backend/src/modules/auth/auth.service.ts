import prisma from '../../config/database';
import { hashPassword, comparePassword } from '../../utils/hash.utils';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken, getTokenExpiry } from '../../utils/jwt.utils';
import { ApiError } from '../../middleware/errorHandler.middleware';

export class AuthService {
  async register(email: string, name: string, password: string) {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new ApiError('Email already registered', 409);

    const hashed = await hashPassword(password);
    const user = await prisma.user.create({
      data: { email, name, password: hashed },
      select: { id: true, email: true, name: true, role: true, xp: true, level: true },
    });

    const accessToken = generateAccessToken({ userId: user.id, email: user.email, role: user.role });
    const refreshToken = generateRefreshToken({ userId: user.id, email: user.email, role: user.role });

    await prisma.refreshToken.create({
      data: { token: refreshToken, userId: user.id, expiresAt: getTokenExpiry(7) },
    });

    return { user, accessToken, refreshToken };
  }

  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw new ApiError('No account found with this email. Please register first.', 404);

    const valid = await comparePassword(password, user.password);
    if (!valid) throw new ApiError('Incorrect password. Please try again.', 401);

    const lastActive = user.lastActiveAt;
    const now = new Date();
    let streak = user.streak;
    if (lastActive) {
      const diffDays = Math.floor((now.getTime() - lastActive.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) streak++;
      else if (diffDays > 1) streak = 1;
    } else {
      streak = 1;
    }

    await prisma.user.update({ where: { id: user.id }, data: { lastActiveAt: now, streak } });

    const accessToken = generateAccessToken({ userId: user.id, email: user.email, role: user.role });
    const refreshToken = generateRefreshToken({ userId: user.id, email: user.email, role: user.role });

    await prisma.refreshToken.create({
      data: { token: refreshToken, userId: user.id, expiresAt: getTokenExpiry(7) },
    });

    const { password: _, ...userWithoutPassword } = user;
    return { user: { ...userWithoutPassword, streak }, accessToken, refreshToken };
  }

  async refreshTokens(token: string) {
    const stored = await prisma.refreshToken.findUnique({ where: { token } });
    if (!stored || stored.expiresAt < new Date()) {
      throw new ApiError('Invalid or expired refresh token', 401);
    }

    const payload = verifyRefreshToken(token);
    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user) throw new ApiError('User not found', 401);

    await prisma.refreshToken.delete({ where: { token } });
    const newAccess = generateAccessToken({ userId: user.id, email: user.email, role: user.role });
    const newRefresh = generateRefreshToken({ userId: user.id, email: user.email, role: user.role });
    await prisma.refreshToken.create({
      data: { token: newRefresh, userId: user.id, expiresAt: getTokenExpiry(7) },
    });

    return { accessToken: newAccess, refreshToken: newRefresh };
  }

  async logout(token: string) {
    await prisma.refreshToken.deleteMany({ where: { token } });
  }
}

export const authService = new AuthService();
