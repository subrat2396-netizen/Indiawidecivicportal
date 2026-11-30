import { Request, Response } from 'express';
import { prisma } from '../config/prisma';
import { sendSuccess, sendError } from '../utils/response';

export class HierarchyController {
  /**
   * List all departments with operational statistics.
   */
  static async getDepartments(req: Request, res: Response) {
    try {
      const departments = await prisma.department.findMany({
        include: {
          _count: {
            select: {
              users: true,
              teams: true,
              problems: true,
              slaRules: true,
            },
          },
        },
        orderBy: { name: 'asc' },
      });

      return sendSuccess(res, departments);
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to fetch departments', 500);
    }
  }

  /**
   * Create a new civic department.
   */
  static async createDepartment(req: Request, res: Response) {
    try {
      const { code, name, category, helpline, contactEmail, description, cityId } = req.body;

      if (!code || !name || !category) {
        return sendError(res, 'Code, name, and category are required', 400);
      }

      // Ensure city exists or default to first
      const defaultCity = await prisma.city.findFirst({ select: { id: true } });
      const targetCityId = cityId || defaultCity?.id || 'bengaluru';

      const existing = await prisma.department.findUnique({ where: { code } });
      if (existing) {
        return sendError(res, `Department with code '${code}' already exists`, 409);
      }

      const dept = await prisma.department.create({
        data: {
          code,
          name,
          category,
          helpline: helpline || '1800-425-0000',
          contactEmail: contactEmail || `${code}@fixmycity.in`,
          description,
          cityId: targetCityId,
          isActive: true,
        },
      });

      return sendSuccess(res, dept, 'Department created successfully', 201);
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to create department', 500);
    }
  }

  /**
   * Update department details or toggle active state.
   */
  static async updateDepartment(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { name, category, helpline, contactEmail, description, isActive } = req.body;

      const updated = await prisma.department.update({
        where: { id },
        data: {
          name,
          category,
          helpline,
          contactEmail,
          description,
          isActive: isActive !== undefined ? Boolean(isActive) : undefined,
        },
      });

      return sendSuccess(res, updated, 'Department updated successfully');
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to update department', 500);
    }
  }

  /**
   * List all designations and their reporting hierarchy.
   */
  static async getDesignations(req: Request, res: Response) {
    try {
      const { departmentId } = req.query;
      const where: any = {};
      if (departmentId) {
        where.OR = [
          { departmentId: String(departmentId) },
          { departmentId: null },
        ];
      }

      const designations = await prisma.designation.findMany({
        where,
        include: {
          reportsTo: true,
          subordinateDesignations: true,
          _count: {
            select: { users: true },
          },
        },
        orderBy: [{ level: 'asc' }, { title: 'asc' }],
      });

      return sendSuccess(res, designations);
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to fetch designations', 500);
    }
  }

  /**
   * Create or update a designation with permissions and reporting line.
   */
  static async saveDesignation(req: Request, res: Response) {
    try {
      const {
        id,
        code,
        title,
        level,
        description,
        reportsToDesignationId,
        canSupervise,
        canApproveExtensions,
        canReassign,
        departmentId,
      } = req.body;

      if (!code || !title || !level) {
        return sendError(res, 'Code, title, and level are required', 400);
      }

      let designation;
      if (id) {
        designation = await prisma.designation.update({
          where: { id },
          data: {
            code,
            title,
            level: Number(level),
            description,
            reportsToDesignationId: reportsToDesignationId || null,
            canSupervise: Boolean(canSupervise),
            canApproveExtensions: Boolean(canApproveExtensions),
            canReassign: Boolean(canReassign),
            departmentId: departmentId || null,
          },
        });
      } else {
        designation = await prisma.designation.upsert({
          where: { code },
          update: {
            title,
            level: Number(level),
            description,
            reportsToDesignationId: reportsToDesignationId || null,
            canSupervise: Boolean(canSupervise),
            canApproveExtensions: Boolean(canApproveExtensions),
            canReassign: Boolean(canReassign),
            departmentId: departmentId || null,
          },
          create: {
            code,
            title,
            level: Number(level),
            description,
            reportsToDesignationId: reportsToDesignationId || null,
            canSupervise: Boolean(canSupervise),
            canApproveExtensions: Boolean(canApproveExtensions),
            canReassign: Boolean(canReassign),
            departmentId: departmentId || null,
          },
        });
      }

      return sendSuccess(res, designation, 'Designation saved successfully');
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to save designation', 500);
    }
  }

  /**
   * List field teams by department/zone/ward.
   */
  static async getTeams(req: Request, res: Response) {
    try {
      const { departmentId, zone, ward } = req.query;
      const where: any = {};
      if (departmentId) where.departmentId = String(departmentId);
      if (zone) where.zone = String(zone);
      if (ward) where.ward = String(ward);

      const teams = await prisma.team.findMany({
        where,
        include: {
          department: true,
          supervisor: {
            select: { id: true, name: true, email: true, phone: true, roleLabel: true },
          },
          _count: {
            select: { members: true, problems: true },
          },
        },
        orderBy: { name: 'asc' },
      });

      return sendSuccess(res, teams);
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to fetch teams', 500);
    }
  }

  /**
   * Create a field team.
   */
  static async createTeam(req: Request, res: Response) {
    try {
      const { code, name, departmentId, zone, ward, supervisorId } = req.body;
      if (!code || !name || !departmentId) {
        return sendError(res, 'Code, name, and departmentId are required', 400);
      }

      const team = await prisma.team.create({
        data: {
          code,
          name,
          departmentId,
          zone,
          ward,
          supervisorId: supervisorId || null,
        },
        include: {
          department: true,
          supervisor: true,
        },
      });

      return sendSuccess(res, team, 'Team created successfully', 201);
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to create team', 500);
    }
  }

  /**
   * Employee Directory with designation, supervisor, department, team, status.
   */
  static async getEmployees(req: Request, res: Response) {
    try {
      const { departmentId, role, designationId, supervisorId, status, search } = req.query;

      const where: any = {
        role: { not: 'citizen' }, // Civic staff only
      };

      if (departmentId) where.departmentId = String(departmentId);
      if (role) where.role = String(role);
      if (designationId) where.designationId = String(designationId);
      if (supervisorId) where.supervisorId = String(supervisorId);
      if (status) where.accountStatus = String(status);

      if (search) {
        const query = String(search);
        where.OR = [
          { name: { contains: query } },
          { email: { contains: query } },
          { phone: { contains: query } },
          { employeeId: { contains: query } },
        ];
      }

      const employees = await prisma.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          roleLabel: true,
          accountStatus: true,
          verificationStatus: true,
          employeeId: true,
          workerProfile: {
            select: { currentWorkload: true },
          },
          departmentId: true,
          departmentRel: {
            select: { id: true, name: true, code: true, category: true },
          },
          designationId: true,
          designation: {
            select: { id: true, title: true, code: true, level: true, canSupervise: true, canApproveExtensions: true },
          },
          supervisorId: true,
          supervisor: {
            select: { id: true, name: true, email: true, roleLabel: true },
          },
          teamId: true,
          team: {
            select: { id: true, name: true, code: true },
          },
          state: true,
          district: true,
          ward: true,
          zone: true,
          createdAt: true,
        },
        orderBy: [{ role: 'asc' }, { name: 'asc' }],
      });

      return sendSuccess(res, employees);
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to fetch employees', 500);
    }
  }

  /**
   * Update an employee's organizational placement (designation, supervisor, department, team, ward).
   */
  static async updateEmployeeAssignment(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const {
        departmentId,
        designationId,
        supervisorId,
        teamId,
        ward,
        zone,
        roleLabel,
        employeeId,
      } = req.body;

      // Prevent circular reporting
      if (supervisorId && supervisorId === id) {
        return sendError(res, 'An employee cannot be their own supervisor', 400);
      }

      const updated = await prisma.user.update({
        where: { id },
        data: {
          departmentId: departmentId || undefined,
          designationId: designationId || undefined,
          supervisorId: supervisorId !== undefined ? (supervisorId || null) : undefined,
          teamId: teamId !== undefined ? (teamId || null) : undefined,
          ward: ward !== undefined ? ward : undefined,
          zone: zone !== undefined ? zone : undefined,
          roleLabel: roleLabel || undefined,
          employeeId: employeeId || undefined,
        },
        include: {
          departmentRel: true,
          designation: true,
          supervisor: true,
          team: true,
        },
      });

      return sendSuccess(res, updated, 'Employee assignment updated successfully');
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to update employee assignment', 500);
    }
  }

  /**
   * Update employee account status (active, deactivated, suspended).
   */
  static async updateEmployeeStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { accountStatus, reason } = req.body;

      if (!['active', 'deactivated', 'suspended'].includes(accountStatus)) {
        return sendError(res, 'Status must be active, deactivated, or suspended', 400);
      }

      const updated = await prisma.user.update({
        where: { id },
        data: { accountStatus },
      });

      return sendSuccess(res, updated, `Employee account set to ${accountStatus}`);
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to update employee status', 500);
    }
  }

  /**
   * List SLA rules by department or category.
   */
  static async getSlaRules(req: Request, res: Response) {
    try {
      const { departmentId, category } = req.query;
      const where: any = {};
      if (departmentId) where.departmentId = String(departmentId);
      if (category) where.category = String(category);

      const rules = await prisma.slaRule.findMany({
        where,
        include: {
          department: true,
        },
        orderBy: [{ severity: 'asc' }, { resolutionHours: 'asc' }],
      });

      return sendSuccess(res, rules);
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to fetch SLA rules', 500);
    }
  }

  /**
   * Create or update an SLA rule.
   */
  static async saveSlaRule(req: Request, res: Response) {
    try {
      const { id, departmentId, category, severity, resolutionHours, escalationIntervalHours, maxEscalationLevel } = req.body;

      if (!category || !severity || !resolutionHours || !escalationIntervalHours) {
        return sendError(res, 'Category, severity, resolutionHours, and escalationIntervalHours are required', 400);
      }

      let rule;
      if (id) {
        rule = await prisma.slaRule.update({
          where: { id },
          data: {
            departmentId: departmentId || null,
            category,
            severity,
            resolutionHours: Number(resolutionHours),
            escalationIntervalHours: Number(escalationIntervalHours),
            maxEscalationLevel: maxEscalationLevel ? Number(maxEscalationLevel) : 5,
          },
        });
      } else {
        rule = await prisma.slaRule.create({
          data: {
            departmentId: departmentId || null,
            category,
            severity,
            resolutionHours: Number(resolutionHours),
            escalationIntervalHours: Number(escalationIntervalHours),
            maxEscalationLevel: maxEscalationLevel ? Number(maxEscalationLevel) : 5,
            isActive: true,
          },
        });
      }

      return sendSuccess(res, rule, 'SLA rule saved successfully');
    } catch (err: any) {
      return sendError(res, err.message || 'Failed to save SLA rule', 500);
    }
  }
}
