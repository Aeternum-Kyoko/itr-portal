import prisma from '../../config/database';
import { ApiError } from '../../middleware/errorHandler.middleware';

export class ArticleService {
  async listArticles(category?: string, module?: string, page = 1, limit = 12) {
    const where = {
      isPublished: true,
      ...(category && { category }),
      ...(module && { module: module as 'ITR' | 'GST' | 'BOTH' }),
    };
    const skip = (page - 1) * limit;
    const [articles, total] = await prisma.$transaction([
      prisma.article.findMany({
        where,
        select: { id: true, title: true, slug: true, summary: true, category: true, module: true, tags: true, readTimeMin: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.article.count({ where }),
    ]);
    return { articles, total };
  }

  async getArticle(slug: string) {
    const article = await prisma.article.findUnique({ where: { slug } });
    if (!article || !article.isPublished) throw new ApiError('Article not found', 404);
    return article;
  }

  async getCategories() {
    const cats = await prisma.article.groupBy({
      by: ['category'],
      where: { isPublished: true },
      _count: { id: true },
    });
    return cats.map(c => ({ name: c.category, count: c._count.id }));
  }

  async createArticle(data: { title: string; slug: string; content: string; summary: string; category: string; module?: 'ITR' | 'GST' | 'BOTH'; tags: string[]; readTimeMin?: number }) {
    const existing = await prisma.article.findUnique({ where: { slug: data.slug } });
    if (existing) throw new ApiError('Article with this slug already exists', 409);
    return prisma.article.create({ data: { ...data, module: data.module || 'BOTH' } });
  }

  async updateArticle(id: string, data: Partial<{ title: string; content: string; summary: string; category: string; tags: string[]; isPublished: boolean; module: 'ITR' | 'GST' | 'BOTH' }>) {
    const article = await prisma.article.findUnique({ where: { id } });
    if (!article) throw new ApiError('Article not found', 404);
    return prisma.article.update({ where: { id }, data });
  }

  async deleteArticle(id: string) {
    await prisma.article.delete({ where: { id } });
  }
}

export const articleService = new ArticleService();

// ─── Quiz Service ──────────────────────────────────────────────────────────

export class QuizService {
  async getRandomQuestions(count = 10, category?: string, module?: string) {
    const where = {
      isActive: true,
      ...(category && { category }),
      ...(module && { module: module as 'ITR' | 'GST' | 'BOTH' }),
    };
    const total = await prisma.quizQuestion.count({ where });
    const skip = Math.max(0, Math.floor(Math.random() * Math.max(1, total - count)));

    return prisma.quizQuestion.findMany({
      where,
      take: Math.min(count, total),
      skip,
      select: { id: true, question: true, options: true, category: true, module: true, difficulty: true, points: true },
    });
  }

  async submitAnswers(userId: string, answers: { questionId: string; selectedAnswer: number; timeTakenSec?: number }[]) {
    const questionIds = answers.map(a => a.questionId);
    const questions = await prisma.quizQuestion.findMany({ where: { id: { in: questionIds } } });

    const results = [];
    let totalScore = 0;
    let correct = 0;

    for (const answer of answers) {
      const question = questions.find(q => q.id === answer.questionId);
      if (!question) continue;

      const isCorrect = question.correctAnswer === answer.selectedAnswer;
      if (isCorrect) {
        correct++;
        totalScore += question.points;
      }

      await prisma.quizAttempt.create({
        data: {
          userId,
          questionId: answer.questionId,
          selectedAnswer: answer.selectedAnswer,
          isCorrect,
          timeTakenSec: answer.timeTakenSec,
        },
      });

      results.push({
        questionId: answer.questionId,
        question: question.question,
        selectedAnswer: answer.selectedAnswer,
        correctAnswer: question.correctAnswer,
        isCorrect,
        explanation: question.explanation,
        points: isCorrect ? question.points : 0,
      });
    }

    const scorePercent = answers.length > 0 ? Math.round((correct / answers.length) * 100) : 0;
    return { results, totalScore, correct, total: answers.length, scorePercent };
  }

  async getUserQuizHistory(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [attempts, total] = await prisma.$transaction([
      prisma.quizAttempt.findMany({
        where: { userId },
        include: { question: { select: { question: true, category: true, module: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.quizAttempt.count({ where: { userId } }),
    ]);
    return { attempts, total };
  }

  async getUserStats(userId: string) {
    const [total, correct] = await prisma.$transaction([
      prisma.quizAttempt.count({ where: { userId } }),
      prisma.quizAttempt.count({ where: { userId, isCorrect: true } }),
    ]);

    return { total, correct, accuracy: total > 0 ? Math.round((correct / total) * 100) : 0 };
  }
}

export const quizService = new QuizService();
