import prisma from '../config/database';
import { ApiError } from '../middleware/errorHandler.middleware';

export class ArticleService {
  async listArticles(category?: string, page = 1, limit = 12) {
    const where = { isPublished: true, ...(category && { category }) };
    const skip = (page - 1) * limit;
    const [articles, total] = await prisma.$transaction([
      prisma.article.findMany({
        where,
        select: { id: true, title: true, slug: true, summary: true, category: true, tags: true, readTimeMin: true, createdAt: true },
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

  async createArticle(data: { title: string; slug: string; content: string; summary: string; category: string; tags: string[]; readTimeMin?: number }) {
    const existing = await prisma.article.findUnique({ where: { slug: data.slug } });
    if (existing) throw new ApiError('Article with this slug already exists', 409);
    return prisma.article.create({ data });
  }

  async updateArticle(id: string, data: Partial<{ title: string; content: string; summary: string; category: string; tags: string[]; isPublished: boolean }>) {
    const article = await prisma.article.findUnique({ where: { id } });
    if (!article) throw new ApiError('Article not found', 404);
    return prisma.article.update({ where: { id }, data });
  }

  async deleteArticle(id: string) {
    await prisma.article.delete({ where: { id } });
  }
}

export const articleService = new ArticleService();
