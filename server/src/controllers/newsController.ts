import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { sendSuccess } from '../utils/response';

export class NewsController {
  static async getNews(req: Request, res: Response) {
    const { cityId, category, searchQuery, onlyEmergency, onlySaved } = req.query as any;

    const where: any = {};

    if (cityId && cityId !== 'all') {
      where.cityId = cityId.toLowerCase();
    }

    if (category && category !== 'all') {
      where.category = category;
    }

    if (onlyEmergency === 'true') {
      where.OR = [{ isEmergencyAlert: true }, { isOfficialNotice: true }];
    }

    if (searchQuery) {
      where.OR = [
        { headline: { contains: searchQuery } },
        { summary: { contains: searchQuery } },
        { sourceName: { contains: searchQuery } },
      ];
    }

    if (onlySaved === 'true' && req.user) {
      where.savedByUsers = {
        some: { userId: req.user.id },
      };
    }

    const news = await prisma.newsArticle.findMany({
      where,
      include: {
        city: true,
      },
      orderBy: { publishedAt: 'desc' },
    });

    const formatted = news.map((n) => ({
      id: n.id,
      headline: n.headline,
      summary: n.summary,
      sourceName: n.sourceName,
      sourceUrl: n.sourceUrl,
      publishedAt: n.publishedAt.toISOString(),
      category: n.category,
      city: n.city.name,
      locality: n.locality,
      thumbnailUrl: n.thumbnailUrl,
      isOfficialNotice: n.isOfficialNotice,
      isEmergencyAlert: n.isEmergencyAlert,
      departmentIssuer: n.departmentIssuer,
      relatedReportId: n.relatedReportId,
      relatedReportTitle: n.relatedReportTitle,
      readingTimeMinutes: n.readingTimeMinutes,
      tags: JSON.parse(n.tagsJson || '[]'),
    }));

    return sendSuccess(res, formatted);
  }

  static async getSources(req: Request, res: Response) {
    const sources = await prisma.newsSource.findMany({
      include: {
        followers: req.user ? { where: { userId: req.user.id } } : false,
      },
    });

    const formatted = sources.map((s) => ({
      id: s.id,
      name: s.name,
      type: s.type,
      isOfficialGovt: s.isOfficialGovt,
      websiteUrl: s.websiteUrl,
      isFollowed: req.user ? (s.followers ? s.followers.length > 0 : false) : false,
    }));

    return sendSuccess(res, formatted);
  }

  static async toggleSave(req: Request, res: Response) {
    if (!req.user) return res.status(401).json({ success: false, message: 'Auth required' });

    const { id } = req.params;
    const existing = await prisma.savedNews.findUnique({
      where: {
        userId_newsId: {
          userId: req.user.id,
          newsId: id,
        },
      },
    });

    if (existing) {
      await prisma.savedNews.delete({ where: { id: existing.id } });
      return sendSuccess(res, false, 'Article removed from bookmarks');
    } else {
      await prisma.savedNews.create({
        data: {
          userId: req.user.id,
          newsId: id,
        },
      });
      return sendSuccess(res, true, 'Article bookmarked');
    }
  }

  static async toggleFollow(req: Request, res: Response) {
    if (!req.user) return res.status(401).json({ success: false, message: 'Auth required' });

    const { id } = req.params;
    const existing = await prisma.followedSource.findUnique({
      where: {
        userId_sourceId: {
          userId: req.user.id,
          sourceId: id,
        },
      },
    });

    if (existing) {
      await prisma.followedSource.delete({ where: { id: existing.id } });
      return sendSuccess(res, false, 'Unfollowed source');
    } else {
      await prisma.followedSource.create({
        data: {
          userId: req.user.id,
          sourceId: id,
        },
      });
      return sendSuccess(res, true, 'Following source');
    }
  }
}
