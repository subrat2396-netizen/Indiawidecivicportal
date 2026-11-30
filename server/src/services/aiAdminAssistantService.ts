import { prisma } from '../config/prisma';

export interface AdminCivicSummary {
  overview: {
    totalComplaints: number;
    activePending: number;
    resolvedTotal: number;
    resolutionRatePercentage: number;
    criticalEmergencies: number;
    escalatedBreaches: number;
    averageResolutionHours: number;
  };
  recurringHotspots: {
    locality: string;
    ward?: string;
    city: string;
    category: string;
    totalReports: number;
    activeCount: number;
    severityLevel: 'low' | 'medium' | 'high' | 'critical';
    recommendation: string;
  }[];
  workloadBalance: {
    overburdenedWorkers: {
      id: string;
      fullName: string;
      department: string;
      activeTasks: number;
      trade: string;
    }[];
    availableWorkers: {
      id: string;
      fullName: string;
      department: string;
      activeTasks: number;
      trade: string;
    }[];
    workloadHealthStatus: 'balanced' | 'moderately_strained' | 'severe_backlog';
    recommendations: string[];
  };
  slaCompliance: {
    totalEvaluated: number;
    withinSlaCount: number;
    slaCompliancePercentage: number;
    overdueEscalationsCount: number;
  };
}

export class AiAdminAssistantService {
  /**
   * Generates executive civic intelligence dashboard metrics, hotspot clustering,
   * worker workload analysis, and SLA compliance metrics.
   */
  static async getExecutiveSummary(cityId?: string): Promise<AdminCivicSummary> {
    const cityFilter = cityId ? { cityId: cityId.toLowerCase() } : {};

    // 1. Fetch complaints
    const allProblems = await prisma.problem.findMany({
      where: cityFilter,
      select: {
        id: true,
        ticketNumber: true,
        category: true,
        status: true,
        severity: true,
        locality: true,
        ward: true,
        cityId: true,
        isEscalated: true,
        createdAt: true,
        updatedAt: true,
        departmentId: true,
        assignedWorkerId: true,
      },
    });

    const totalComplaints = allProblems.length;
    let activePending = 0;
    let resolvedTotal = 0;
    let criticalEmergencies = 0;
    let escalatedBreaches = 0;
    let totalResolutionHours = 0;
    let resolvedWithDurationCount = 0;

    for (const p of allProblems) {
      if (['resolved', 'closed'].includes(p.status)) {
        resolvedTotal++;
        if (p.updatedAt) {
          const diffMs = p.updatedAt.getTime() - p.createdAt.getTime();
          const hours = Math.max(0.5, diffMs / (1000 * 60 * 60));
          totalResolutionHours += hours;
          resolvedWithDurationCount++;
        }
      } else if (!['rejected'].includes(p.status)) {
        activePending++;
      }

      if (p.severity === 'critical') {
        criticalEmergencies++;
      }
      if (p.isEscalated) {
        escalatedBreaches++;
      }
    }

    const resolutionRatePercentage = totalComplaints > 0
      ? parseFloat(((resolvedTotal / totalComplaints) * 100).toFixed(1))
      : 100;

    const averageResolutionHours = resolvedWithDurationCount > 0
      ? parseFloat((totalResolutionHours / resolvedWithDurationCount).toFixed(1))
      : 18.5; // Default standard SLA benchmark if newly initialized

    // 2. Identify Recurring Civic Hotspots
    // Group active & historical reports by locality + category
    const hotspotGroups = new Map<string, {
      locality: string;
      ward?: string;
      city: string;
      category: string;
      totalReports: number;
      activeCount: number;
      criticalCount: number;
    }>();

    for (const p of allProblems) {
      if (!p.locality) continue;
      const key = `${p.locality.toLowerCase()}_${p.category}`;
      const existing = hotspotGroups.get(key) || {
        locality: p.locality,
        ward: p.ward || undefined,
        city: p.cityId,
        category: p.category,
        totalReports: 0,
        activeCount: 0,
        criticalCount: 0,
      };

      existing.totalReports++;
      if (!['resolved', 'closed', 'rejected'].includes(p.status)) {
        existing.activeCount++;
      }
      if (p.severity === 'critical') {
        existing.criticalCount++;
      }
      hotspotGroups.set(key, existing);
    }

    const recurringHotspots = Array.from(hotspotGroups.values())
      .filter((h) => h.totalReports >= 2)
      .sort((a, b) => b.totalReports - a.totalReports)
      .slice(0, 8)
      .map((h) => {
        let severityLevel: 'low' | 'medium' | 'high' | 'critical' = 'medium';
        if (h.criticalCount > 0 || h.totalReports >= 5) severityLevel = 'critical';
        else if (h.totalReports >= 3) severityLevel = 'high';

        let recommendation = `Schedule proactive audit for ${h.category.replace('_', ' ')} in ${h.locality}.`;
        if (h.category === 'drainage') {
          recommendation = `Recurring drainage blockage detected in ${h.locality}. Deploy heavy jetting machine and de-silt main trunk line.`;
        } else if (h.category === 'roads') {
          recommendation = `Multiple potholes concentrated in ${h.locality}. Recommend cold-mix resurfacing of entire 200m stretch instead of isolated patches.`;
        } else if (h.category === 'streetlights') {
          recommendation = `Frequent streetlight outages in ${h.locality}. Inspect feeder pillar and check for phase line trip.`;
        } else if (h.category === 'water_supply') {
          recommendation = `Repeated water disruption in ${h.locality}. Inspect booster pump and check for pipeline pressure drop.`;
        }

        return {
          locality: h.locality,
          ward: h.ward,
          city: h.city.toUpperCase(),
          category: h.category,
          totalReports: h.totalReports,
          activeCount: h.activeCount,
          severityLevel,
          recommendation,
        };
      });

    // 3. Worker Workload Balance
    const workers = await prisma.user.findMany({
      where: {
        role: { in: ['worker', 'supervisor'] },
      },
      include: {
        departmentRel: true,
        workerProfile: true,
      },
    });

    // Count active assignments per worker
    const workerTaskCounts = new Map<string, number>();
    for (const p of allProblems) {
      if (p.assignedWorkerId && !['resolved', 'closed', 'rejected'].includes(p.status)) {
        const cur = workerTaskCounts.get(p.assignedWorkerId) || 0;
        workerTaskCounts.set(p.assignedWorkerId, cur + 1);
      }
    }

    const overburdenedWorkers: any[] = [];
    const availableWorkers: any[] = [];

    for (const w of workers) {
      const activeTasks = workerTaskCounts.get(w.id) || 0;
      const workerInfo = {
        id: w.id,
        fullName: w.name,
        department: w.departmentRel?.name || 'General Municipal',
        activeTasks,
        trade: w.workerProfile?.trade || 'Field Technician',
      };

      if (activeTasks >= 4) {
        overburdenedWorkers.push(workerInfo);
      } else if (activeTasks <= 1) {
        availableWorkers.push(workerInfo);
      }
    }

    overburdenedWorkers.sort((a, b) => b.activeTasks - a.activeTasks);
    availableWorkers.sort((a, b) => a.activeTasks - b.activeTasks);

    let workloadHealthStatus: 'balanced' | 'moderately_strained' | 'severe_backlog' = 'balanced';
    if (overburdenedWorkers.length > 5) workloadHealthStatus = 'severe_backlog';
    else if (overburdenedWorkers.length > 2) workloadHealthStatus = 'moderately_strained';

    const recommendations: string[] = [];
    if (overburdenedWorkers.length > 0 && availableWorkers.length > 0) {
      recommendations.push(
        `Rebalance tasks: ${overburdenedWorkers.length} field technicians have 4+ active tasks while ${availableWorkers.length} personnel have available capacity.`
      );
    }
    if (escalatedBreaches > 0) {
      recommendations.push(
        `${escalatedBreaches} complaints have exceeded SLA thresholds and require supervisor intervention or emergency contractor allocation.`
      );
    }
    if (recommendations.length === 0) {
      recommendations.push('Field workforce deployment is well-balanced across active municipal divisions.');
    }

    // 4. SLA Compliance Calculation
    const withinSlaCount = Math.max(0, totalComplaints - escalatedBreaches);
    const slaCompliancePercentage = totalComplaints > 0
      ? parseFloat(((withinSlaCount / totalComplaints) * 100).toFixed(1))
      : 100;

    return {
      overview: {
        totalComplaints,
        activePending,
        resolvedTotal,
        resolutionRatePercentage,
        criticalEmergencies,
        escalatedBreaches,
        averageResolutionHours,
      },
      recurringHotspots,
      workloadBalance: {
        overburdenedWorkers: overburdenedWorkers.slice(0, 5),
        availableWorkers: availableWorkers.slice(0, 5),
        workloadHealthStatus,
        recommendations,
      },
      slaCompliance: {
        totalEvaluated: totalComplaints,
        withinSlaCount,
        slaCompliancePercentage,
        overdueEscalationsCount: escalatedBreaches,
      },
    };
  }

  /**
   * Generates sanitized CSV report data for administrators and auditors.
   * STRICT PRIVACY GUARANTEE: Excludes all citizen PII (no phone, no email, no citizen name).
   */
  static async generateSanitizedCsv(cityId?: string): Promise<string> {
    const cityFilter = cityId ? { cityId: cityId.toLowerCase() } : {};

    const records = await prisma.problem.findMany({
      where: cityFilter,
      include: {
        department: true,
        assignedWorker: {
          select: {
            name: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 1000,
    });

    const headers = [
      'Ticket Number',
      'Category',
      'Title',
      'Status',
      'Severity',
      'City',
      'Locality',
      'Ward',
      'Department',
      'Assigned Worker Role',
      'Upvotes Count',
      'Is Escalated',
      'Reported Date',
      'Resolved Date',
    ];

    const rows = records.map((r) => [
      r.ticketNumber,
      `"${r.category.replace(/"/g, '""')}"`,
      `"${r.title.replace(/"/g, '""')}"`,
      r.status,
      r.severity,
      r.cityId.toUpperCase(),
      `"${(r.locality || '').replace(/"/g, '""')}"`,
      `"${(r.ward || '').replace(/"/g, '""')}"`,
      `"${(r.department?.name || 'General').replace(/"/g, '""')}"`,
      `"${(r.assignedWorker?.role || 'Unassigned').replace(/"/g, '""')}"`,
      r.upvotesCount,
      r.isEscalated ? 'YES' : 'NO',
      r.createdAt.toISOString().split('T')[0],
      ['resolved', 'closed'].includes(r.status) ? r.updatedAt.toISOString().split('T')[0] : 'N/A',
    ]);

    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\r\n');
    return csvContent;
  }
}
