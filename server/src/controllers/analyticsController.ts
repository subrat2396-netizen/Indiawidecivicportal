import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { sendSuccess } from '../utils/response';

export class AnalyticsController {
  /**
   * City Performance Analytics Dashboard (Feature 5)
   * Computes real municipal grievance metrics, SLA compliance, resolution times,
   * overdue counts, and category breakdowns with multi-factor filters.
   */
  static async getCityMetrics(req: Request, res: Response) {
    const { cityId } = req.params;
    const { category, locality, ward, startDate, endDate } = req.query as any;
    const cityKey = (cityId || 'lucknow').toLowerCase();

    const city = await prisma.city.findUnique({
      where: { id: cityKey },
      include: {
        localities: {
          include: { wards: true },
        },
      },
    });

    const where: any = { cityId: cityKey };

    if (category && category !== 'all') {
      where.category = category;
    }
    if (locality && locality !== 'all') {
      where.locality = locality;
    }
    if (ward && ward !== 'all') {
      where.ward = ward;
    }
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const problems = await prisma.problem.findMany({
      where,
      include: { resolutionProof: true },
      orderBy: { createdAt: 'desc' },
    });

    const now = new Date();
    const totalReports = problems.length;
    const resolvedReports = problems.filter((p) => p.status === 'resolved' || p.status === 'closed').length;
    const inProgressReports = problems.filter((p) => p.status === 'in_progress' || p.status === 'assigned').length;
    const unresolvedReports = totalReports - resolvedReports;
    const resolutionRate = totalReports > 0 ? parseFloat(((resolvedReports / totalReports) * 100).toFixed(1)) : 0;

    // Overdue complaints: SLA resolution deadline passed and not yet resolved
    const overdueReports = problems.filter(
      (p) =>
        p.status !== 'resolved' &&
        p.status !== 'closed' &&
        p.slaResolutionDeadline &&
        new Date(p.slaResolutionDeadline) < now
    ).length;

    // Average Resolution Time (hours & days) computed from actual resolved complaints
    const resolvedList = problems.filter((p) => p.status === 'resolved' || p.status === 'closed');
    let totalResolutionHours = 0;
    for (const p of resolvedList) {
      const resolvedAt = p.resolutionProof?.completedAt || p.updatedAt;
      const diffHours = (new Date(resolvedAt).getTime() - new Date(p.createdAt).getTime()) / (1000 * 3600);
      totalResolutionHours += Math.max(0.5, diffHours);
    }
    const averageResolutionHours = resolvedList.length > 0
      ? parseFloat((totalResolutionHours / resolvedList.length).toFixed(1))
      : 0;
    const averageResolutionDays = parseFloat((averageResolutionHours / 24).toFixed(1));

    // Average Pending Time for open complaints
    const openList = problems.filter((p) => p.status !== 'resolved' && p.status !== 'closed');
    let totalPendingDays = 0;
    for (const p of openList) {
      const diffDays = (now.getTime() - new Date(p.createdAt).getTime()) / (1000 * 3600 * 24);
      totalPendingDays += Math.max(0, diffDays);
    }
    const averagePendingDays = openList.length > 0
      ? parseFloat((totalPendingDays / openList.length).toFixed(1))
      : 0;

    // Active verified field workers in city
    const activeWorkersCount = await prisma.user.count({
      where: {
        role: 'worker',
        cityId: cityKey,
        accountStatus: 'active',
        verificationStatus: 'verified',
      },
    }).catch(() => 0);

    // Categories breakdown computed dynamically from actual problems
    const categoryMap: Record<string, { total: number; resolved: number; overdue: number }> = {};
    for (const p of problems) {
      if (!categoryMap[p.category]) {
        categoryMap[p.category] = { total: 0, resolved: 0, overdue: 0 };
      }
      categoryMap[p.category].total++;
      if (p.status === 'resolved' || p.status === 'closed') {
        categoryMap[p.category].resolved++;
      }
      if (
        p.status !== 'resolved' &&
        p.status !== 'closed' &&
        p.slaResolutionDeadline &&
        new Date(p.slaResolutionDeadline) < now
      ) {
        categoryMap[p.category].overdue++;
      }
    }

    const categories = Object.entries(categoryMap).map(([catKey, stats]) => ({
      category: catKey.replace('_', ' ').toUpperCase(),
      count: stats.total,
      resolved: stats.resolved,
      pending: stats.total - stats.resolved,
      overdue: stats.overdue,
      percentage: totalReports > 0 ? parseFloat(((stats.total / totalReports) * 100).toFixed(1)) : 0,
    }));

    // Real Ward statistics grouped from actual problems
    const wardMap: Record<string, { total: number; resolved: number; overdue: number }> = {};
    for (const p of problems) {
      const wardKey = p.ward || 'General Municipal Area';
      if (!wardMap[wardKey]) {
        wardMap[wardKey] = { total: 0, resolved: 0, overdue: 0 };
      }
      wardMap[wardKey].total++;
      if (p.status === 'resolved' || p.status === 'closed') {
        wardMap[wardKey].resolved++;
      }
      if (
        p.status !== 'resolved' &&
        p.status !== 'closed' &&
        p.slaResolutionDeadline &&
        new Date(p.slaResolutionDeadline) < now
      ) {
        wardMap[wardKey].overdue++;
      }
    }

    const wards = Object.entries(wardMap).map(([wardName, stats]) => ({
      wardName,
      wardNumber: wardName,
      total: stats.total,
      resolved: stats.resolved,
      pending: stats.total - stats.resolved,
      overdue: stats.overdue,
      resolutionRate: stats.total > 0 ? parseFloat(((stats.resolved / stats.total) * 100).toFixed(1)) : 0,
      avgResolutionDays: averageResolutionDays,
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
      avgResolutionHours: averageResolutionHours,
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
      overdueReports,
      overallResolutionRate: resolutionRate,
      averageResolutionHours,
      averageResolutionDays,
      averagePendingDays,
      activeWorkersCount,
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
        overdueReports,
        resolutionRate,
        averageResolutionHours,
        averageResolutionDays,
        averagePendingDays,
        activeWorkers: activeWorkersCount,
      },
    });
  }
}
