"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NewsController = void 0;
const prisma_1 = require("../config/prisma");
const response_1 = require("../utils/response");
class NewsController {
    static async getNews(req, res) {
        const { cityId, category, searchQuery, onlyEmergency, onlySaved } = req.query;
        const where = {};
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
        const news = await prisma_1.prisma.newsArticle.findMany({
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
        return (0, response_1.sendSuccess)(res, formatted);
    }
    static async getSources(req, res) {
        const sources = await prisma_1.prisma.newsSource.findMany({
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
        return (0, response_1.sendSuccess)(res, formatted);
    }
    static async toggleSave(req, res) {
        if (!req.user)
            return res.status(401).json({ success: false, message: 'Auth required' });
        const { id } = req.params;
        const existing = await prisma_1.prisma.savedNews.findUnique({
            where: {
                userId_newsId: {
                    userId: req.user.id,
                    newsId: id,
                },
            },
        });
        if (existing) {
            await prisma_1.prisma.savedNews.delete({ where: { id: existing.id } });
            return (0, response_1.sendSuccess)(res, false, 'Article removed from bookmarks');
        }
        else {
            await prisma_1.prisma.savedNews.create({
                data: {
                    userId: req.user.id,
                    newsId: id,
                },
            });
            return (0, response_1.sendSuccess)(res, true, 'Article bookmarked');
        }
    }
    static async toggleFollow(req, res) {
        if (!req.user)
            return res.status(401).json({ success: false, message: 'Auth required' });
        const { id } = req.params;
        const existing = await prisma_1.prisma.followedSource.findUnique({
            where: {
                userId_sourceId: {
                    userId: req.user.id,
                    sourceId: id,
                },
            },
        });
        if (existing) {
            await prisma_1.prisma.followedSource.delete({ where: { id: existing.id } });
            return (0, response_1.sendSuccess)(res, false, 'Unfollowed source');
        }
        else {
            await prisma_1.prisma.followedSource.create({
                data: {
                    userId: req.user.id,
                    sourceId: id,
                },
            });
            return (0, response_1.sendSuccess)(res, true, 'Following source');
        }
    }
}
exports.NewsController = NewsController;
