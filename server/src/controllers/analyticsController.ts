import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { sendSuccess } from '../utils/response';

export class AnalyticsController {
  static async getCityMetrics(req: Request, res: Response) {
    const { cityId } = req.params;
    const cityKey = (cityId || 'lucknow').toLowerCase();

    const city = await prisma.city.findUnique({
      where: { id: cityKey },
      include: {
        localities: {
          include: { wards: true },
        },
      },
    });

    const problems = await prisma.problem.findMany({
      where: { cityId: cityKey },
    });

    const totalReports = problems.length;
    const resolvedReports = problems.filter((p) => p.status === 'resolved' || p.status === 'closed').length;
    const inProgressReports = problems.filter((p) => p.status === 'in_progress' || p.status === 'assigned').length;
    const unresolvedReports = totalReports - resolvedReports;
    const resolutionRate = totalReports > 0 ? parseFloat(((resolvedReports / totalReports) * 100).toFixed(1)) : 0;

    // Categories breakdown computed dynamically from actual problems
    const categoryMap: Record<string, { total: number; resolved: number }> = {};
    for (const p of problems) {
      if (!categoryMap[p.category]) {
        categoryMap[p.category] = { total: 0, resolved: 0 };
      }
      categoryMap[p.category].total++;
      if (p.status === 'resolved' || p.status === 'closed') {
        categoryMap[p.category].resolved++;
      }
    }

    const categories = Object.entries(categoryMap).map(([category, stats]) => ({
      category: category.replace('_', ' ').toUpperCase(),
      count: stats.total,
      resolved: stats.resolved,
      pending: stats.total - stats.resolved,
      percentage: totalReports > 0 ? parseFloat(((stats.total / totalReports) * 100).toFixed(1)) : 0,
    }));

    // Real Ward statistics grouped from actual problems
    const wardMap: Record<string, { total: number; resolved: number }> = {};
    for (const p of problems) {
      const wardKey = p.ward || 'General Municipal Area';
      if (!wardMap[wardKey]) {
        wardMap[wardKey] = { total: 0, resolved: 0 };
      }
      wardMap[wardKey].total++;
      if (p.status === 'resolved' || p.status === 'closed') {
        wardMap[wardKey].resolved++;
      }
    }

    const wards = Object.entries(wardMap).map(([wardName, stats]) => ({
      wardName,
      wardNumber: wardName,
      total: stats.total,
      resolved: stats.resolved,
      pending: stats.total - stats.resolved,
      resolutionRate: stats.total > 0 ? parseFloat(((stats.resolved / stats.total) * 100).toFixed(1)) : 0,
      avgResolutionDays: 0,
    }));

    // Monthly Trend computed from actual problem creation dates
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyMap: Record<string, { submitted: number; resolved: number }> = {};

    for (const p of problems) {
      const m = monthNames[new Date(p.createdAt).getMonth()];
      if (!monthlyMap[m]) {
        monthlyMap[m] = { submitted: 0, resolved: 0 };
      }
      monthlyMap[m].submitted++;
      if (p.status === 'resolved' || p.status === 'closed') {
        monthlyMap[m].resolved++;
      }
    }

    const monthlyTrend = Object.entries(monthlyMap).map(([month, stats]) => ({
      month,
      submitted: stats.submitted,
      resolved: stats.resolved,
      avgResolutionHours: 0,
    }));

    return sendSuccess(res, {
      cityId: city?.id || cityKey,
      cityName: city?.name || cityKey,
      state: city?.state || 'India',
      lastUpdated: new Date().toISOString(),
      totalReports,
      resolvedReports,
      unresolvedReports,
      inProgressReports,
      overallResolutionRate: resolutionRate,
      averagePendingDays: 0,
      activeWorkersCount: 0,
      categories,
      wards,
      monthlyTrend,
      hotspots: [],
      city: {
        id: city?.id || cityKey,
        name: city?.name || cityKey,
        state: city?.state || 'India',
        district: city?.district || '',
        municipalCorporation: city?.municipalCorporation || 'Municipal Corporation',
        helplinePhone: city?.helplinePhone || '112 / 1533',
        officialPortalUrl: city?.officialPortalUrl || 'https://india.gov.in',
      },
      summary: {
        totalReports,
        resolvedReports,
        inProgressReports,
        unresolvedReports,
        resolutionRate,
        averageResolutionHours: 0,
        activeWorkers: 0,
      },
    });
  }
}
