import prisma from '../config/database';
import { ApiError } from '../middleware/errorHandler.middleware';

export class QuizService {
  async getRandomQuestions(count = 10, category?: string) {
    const where = { isActive: true, ...(category && { category }) };
    const total = await prisma.quizQuestion.count({ where });
    const skip = Math.max(0, Math.floor(Math.random() * (total - count)));

    return prisma.quizQuestion.findMany({
      where,
      take: Math.min(count, total),
      skip,
      select: { id: true, question: true, options: true, category: true, difficulty: true, points: true },
      // Don't send correctAnswer to client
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
        include: { question: { select: { question: true, category: true } } },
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

    const byCategory = await prisma.quizAttempt.groupBy({
      by: ['questionId'],
      where: { userId },
    });

    return { total, correct, accuracy: total > 0 ? Math.round((correct / total) * 100) : 0 };
  }
}

export const quizService = new QuizService();
