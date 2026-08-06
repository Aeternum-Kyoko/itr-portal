import prisma from '../../config/database';
import { logger } from '../../utils/logger.utils';

export class LearningPathService {
  async getAllPaths() {
    return prisma.learningPath.findMany({
      where: { isPublished: true },
      include: {
        _count: { select: { lessons: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async getPathDetail(pathId: string) {
    return prisma.learningPath.findUnique({
      where: { id: pathId },
      include: {
        lessons: { orderBy: { order: 'asc' } },
      },
    });
  }

  async getUserProgress(userId: string) {
    return prisma.userPathProgress.findMany({
      where: { userId },
      include: { path: { select: { title: true, totalLessons: true } } },
    });
  }

  async getPathProgress(userId: string, pathId: string) {
    const path = await prisma.learningPath.findUnique({
      where: { id: pathId },
      include: { lessons: { orderBy: { order: 'asc' } } },
    });
    if (!path) throw new Error('Path not found');

    let progress = await prisma.userPathProgress.findUnique({
      where: { userId_pathId: { userId, pathId } },
    });

    if (!progress) {
      // Auto-enroll
      progress = await prisma.userPathProgress.create({
        data: { userId, pathId, currentLessonId: path.lessons[0]?.id || null },
      });
      logger.info(`User ${userId} enrolled in path ${pathId}`);
    }

    return { path, progress };
  }

  async completeLesson(userId: string, pathId: string, lessonId: string) {
    const path = await prisma.learningPath.findUnique({
      where: { id: pathId },
      include: { lessons: { orderBy: { order: 'asc' } } },
    });
    if (!path) throw new Error('Path not found');

    let progress = await prisma.userPathProgress.findUnique({
      where: { userId_pathId: { userId, pathId } },
    });

    if (!progress) {
      progress = await prisma.userPathProgress.create({
        data: { userId, pathId, currentLessonId: lessonId, completedLessons: [lessonId] },
      });
    } else if (!progress.completedLessons.includes(lessonId)) {
      const updatedCompleted = [...progress.completedLessons, lessonId];
      const lessonIndex = path.lessons.findIndex(l => l.id === lessonId);
      const nextLesson = path.lessons[lessonIndex + 1];
      const percent = Math.round((updatedCompleted.length / path.lessons.length) * 100);
      const isComplete = updatedCompleted.length === path.lessons.length;

      progress = await prisma.userPathProgress.update({
        where: { id: progress.id },
        data: {
          completedLessons: updatedCompleted,
          currentLessonId: nextLesson?.id || null,
          progressPercent: percent,
          completedAt: isComplete ? new Date() : null,
        },
      });

      // Award XP for lesson completion
      const lesson = path.lessons.find(l => l.id === lessonId);
      if (lesson) {
        const { gamificationService } = await import('../gamification/gamification.service');
        await gamificationService.awardXP(userId, lesson.xpReward);
      }

      logger.info(`User ${userId} completed lesson ${lessonId} in path ${pathId} (${percent}%)`);
    }

    return progress;
  }

  async getRecommendedPaths(userId: string) {
    const allPaths = await prisma.learningPath.findMany({
      where: { isPublished: true },
      include: { _count: { select: { lessons: true } } },
    });

    const userProgress = await prisma.userPathProgress.findMany({
      where: { userId },
    });

    const inProgress = userProgress.filter(p => p.progressPercent > 0 && p.progressPercent < 100);
    const completedPathIds = new Set(userProgress.filter(p => p.completedAt).map(p => p.pathId));
    const startedPathIds = new Set(userProgress.map(p => p.pathId));

    return {
      inProgress: allPaths.filter(p => inProgress.some(ip => ip.pathId === p.id)),
      recommended: allPaths.filter(p => !startedPathIds.has(p.id) && p.difficulty === 'BEGINNER'),
      completed: allPaths.filter(p => completedPathIds.has(p.id)),
    };
  }
}

export const learningPathService = new LearningPathService();
