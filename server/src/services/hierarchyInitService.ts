import { prisma } from '../config/prisma';

export class HierarchyInitService {
  /**
   * Initializes standard departments, designations, and SLA rules if not already present.
   */
  static async initializeDefaults(): Promise<void> {
    try {
      // Find default city for baseline bindings (e.g. "bengaluru" or first available city)
      const firstCity = await prisma.city.findFirst({
        orderBy: { id: 'asc' },
      });
      const defaultCityId = firstCity?.id || 'bengaluru';

      // 1. Initialize Standard Departments
      const standardDepartments = [
        {
          code: 'electrical',
          name: 'Electrical Department',
          category: 'electrical',
          helpline: '1912',
          contactEmail: 'electrical.civic@fixmycity.in',
          description: 'Power distribution, transformer maintenance, and public electrical hazard management.',
        },
        {
          code: 'sanitation',
          name: 'Sanitation and Waste Management Department',
          category: 'sanitation',
          helpline: '1800-425-1101',
          contactEmail: 'waste.sanitation@fixmycity.in',
          description: 'Solid waste collection, segregation, landfill transfer, and commercial litter clearing.',
        },
        {
          code: 'roads',
          name: 'Road Maintenance Department',
          category: 'roads',
          helpline: '1800-425-1102',
          contactEmail: 'roads.infrastructure@fixmycity.in',
          description: 'Asphalt paving, pothole repairs, lane marking, and pedestrian sidewalk maintenance.',
        },
        {
          code: 'water_supply',
          name: 'Water Supply Department',
          category: 'water_supply',
          helpline: '1800-425-1103',
          contactEmail: 'water.board@fixmycity.in',
          description: 'Municipal pipeline leaks, water purity, reservoir storage, and tanker dispatch.',
        },
        {
          code: 'drainage',
          name: 'Drainage and Sewerage Department',
          category: 'drainage',
          helpline: '1800-425-1104',
          contactEmail: 'drainage.sewer@fixmycity.in',
          description: 'Stormwater drains, unclogging manholes, sewage lines, and monsoon waterlogging triage.',
        },
        {
          code: 'public_health',
          name: 'Public Health and Street Cleaning Department',
          category: 'public_health',
          helpline: '1800-425-1105',
          contactEmail: 'public.health@fixmycity.in',
          description: 'Fogging against vector-borne disease, street sweeping, and public toilet hygiene.',
        },
        {
          code: 'streetlights',
          name: 'Street Lighting Department',
          category: 'streetlights',
          helpline: '1800-425-1106',
          contactEmail: 'streetlights@fixmycity.in',
          description: 'LED streetlamp repairs, faulty feeder panels, timers, and junction illumination.',
        },
        {
          code: 'parks',
          name: 'Parks and Public Spaces Department',
          category: 'parks',
          helpline: '1800-425-1107',
          contactEmail: 'horticulture.parks@fixmycity.in',
          description: 'Public gardens, fallen tree branches, playground equipment, and green verges.',
        },
        {
          code: 'infrastructure',
          name: 'Building and Public Infrastructure Maintenance Department',
          category: 'infrastructure',
          helpline: '1800-425-1108',
          contactEmail: 'civic.infra@fixmycity.in',
          description: 'Government building repairs, community centers, pedestrian subways, and boundary walls.',
        },
        {
          code: 'traffic_infra',
          name: 'Traffic & Transport Infrastructure Department',
          category: 'traffic_infra',
          helpline: '1800-425-1109',
          contactEmail: 'traffic.infra@fixmycity.in',
          description: 'Traffic signals, speed breakers, road safety bollards, and pedestrian crossing beacons.',
        },
      ];

      for (const dept of standardDepartments) {
        await prisma.department.upsert({
          where: { code: dept.code },
          update: {
            name: dept.name,
            category: dept.category,
            helpline: dept.helpline,
            contactEmail: dept.contactEmail,
            description: dept.description,
            isActive: true,
          },
          create: {
            cityId: defaultCityId,
            code: dept.code,
            name: dept.name,
            category: dept.category,
            helpline: dept.helpline,
            contactEmail: dept.contactEmail,
            description: dept.description,
            isActive: true,
          },
        });
      }

      // 2. Initialize Core Designations (Level 1 through Level 8)
      const designations = [
        {
          code: 'COMMISSIONER',
          title: 'Municipal Commissioner',
          level: 8,
          canSupervise: true,
          canApproveExtensions: true,
          canReassign: true,
          description: 'Highest administrative authority for civic operations across the municipal corporation.',
        },
        {
          code: 'ADDL_COMMISSIONER',
          title: 'Additional Municipal Commissioner',
          level: 7,
          reportsToCode: 'COMMISSIONER',
          canSupervise: true,
          canApproveExtensions: true,
          canReassign: true,
          description: 'Zonal head overseeing multiple municipal departments and administrative wings.',
        },
        {
          code: 'DEPT_HEAD',
          title: 'Department Head / Executive Engineer',
          level: 6,
          reportsToCode: 'ADDL_COMMISSIONER',
          canSupervise: true,
          canApproveExtensions: true,
          canReassign: true,
          description: 'Chief technical officer responsible for complete departmental operations and project delivery.',
        },
        {
          code: 'ASST_ENGINEER',
          title: 'Assistant Executive Engineer (AEE)',
          level: 5,
          reportsToCode: 'DEPT_HEAD',
          canSupervise: true,
          canApproveExtensions: true,
          canReassign: true,
          description: 'Sub-divisional officer managing ward-level engineering works and contractor performance.',
        },
        {
          code: 'JUNIOR_ENGINEER',
          title: 'Junior Engineer (JE)',
          level: 4,
          reportsToCode: 'ASST_ENGINEER',
          canSupervise: true,
          canApproveExtensions: true,
          canReassign: true,
          description: 'Ward field engineer conducting ground verifications and technical estimations.',
        },
        {
          code: 'SUPERVISOR',
          title: 'Field Supervisor / Sanitary Inspector',
          level: 3,
          reportsToCode: 'JUNIOR_ENGINEER',
          canSupervise: true,
          canApproveExtensions: true,
          canReassign: true,
          description: 'Operational team leader overseeing daily muster, crew dispatch, and SLA compliance.',
        },
        {
          code: 'SR_TECHNICIAN',
          title: 'Senior Technician / Master Electrician',
          level: 2,
          reportsToCode: 'SUPERVISOR',
          canSupervise: false,
          canApproveExtensions: false,
          canReassign: false,
          description: 'Experienced trade specialist handling complex field repairs and diagnostic maintenance.',
        },
        {
          code: 'FIELD_WORKER',
          title: 'Field Technician / Electrician / Lineman',
          level: 1,
          reportsToCode: 'SUPERVISOR',
          canSupervise: false,
          canApproveExtensions: false,
          canReassign: false,
          description: 'Frontline ground technician executing physical repairs, patching, and restoration.',
        },
      ];

      // First pass: upsert designations without reportsTo
      for (const d of designations) {
        await prisma.designation.upsert({
          where: { code: d.code },
          update: {
            title: d.title,
            level: d.level,
            canSupervise: d.canSupervise,
            canApproveExtensions: d.canApproveExtensions,
            canReassign: d.canReassign,
            description: d.description,
            isActive: true,
          },
          create: {
            code: d.code,
            title: d.title,
            level: d.level,
            canSupervise: d.canSupervise,
            canApproveExtensions: d.canApproveExtensions,
            canReassign: d.canReassign,
            description: d.description,
            isActive: true,
          },
        });
      }

      // Second pass: establish reportsTo links
      for (const d of designations) {
        if (d.reportsToCode) {
          const parent = await prisma.designation.findUnique({ where: { code: d.reportsToCode } });
          if (parent) {
            await prisma.designation.update({
              where: { code: d.code },
              data: { reportsToDesignationId: parent.id },
            });
          }
        }
      }

      // 3. Initialize Default SLA Rules (Critical, High, Medium, Low)
      const defaultSlaRules = [
        {
          category: 'all',
          severity: 'critical',
          resolutionHours: 6,
          escalationIntervalHours: 2,
          maxEscalationLevel: 5,
        },
        {
          category: 'all',
          severity: 'high',
          resolutionHours: 24,
          escalationIntervalHours: 8,
          maxEscalationLevel: 4,
        },
        {
          category: 'all',
          severity: 'medium',
          resolutionHours: 48,
          escalationIntervalHours: 16,
          maxEscalationLevel: 3,
        },
        {
          category: 'all',
          severity: 'low',
          resolutionHours: 72,
          escalationIntervalHours: 24,
          maxEscalationLevel: 3,
        },
      ];

      for (const rule of defaultSlaRules) {
        const existing = await prisma.slaRule.findFirst({
          where: {
            departmentId: null,
            category: rule.category,
            severity: rule.severity,
          },
        });

        if (!existing) {
          await prisma.slaRule.create({
            data: {
              departmentId: null,
              category: rule.category,
              severity: rule.severity,
              resolutionHours: rule.resolutionHours,
              escalationIntervalHours: rule.escalationIntervalHours,
              maxEscalationLevel: rule.maxEscalationLevel,
              isActive: true,
            },
          });
        }
      }

      console.log('✅ Hierarchical departments, designations, and SLA escalation rules initialized successfully.');
    } catch (err) {
      console.warn('Hierarchy initialization note:', err);
    }
  }
}
