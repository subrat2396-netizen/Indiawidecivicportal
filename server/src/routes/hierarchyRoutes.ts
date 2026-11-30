import { Router } from 'express';
import { HierarchyController } from '../controllers/hierarchyController';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

// Departments
router.get('/departments', authenticateToken, HierarchyController.getDepartments);
router.post('/departments', authenticateToken, requireRole('super_admin', 'dept_admin'), HierarchyController.createDepartment);
router.patch('/departments/:id', authenticateToken, requireRole('super_admin', 'dept_admin'), HierarchyController.updateDepartment);

// Designations
router.get('/designations', authenticateToken, HierarchyController.getDesignations);
router.post('/designations', authenticateToken, requireRole('super_admin', 'dept_admin'), HierarchyController.saveDesignation);

// Teams
router.get('/teams', authenticateToken, HierarchyController.getTeams);
router.post('/teams', authenticateToken, requireRole('super_admin', 'dept_admin', 'officer'), HierarchyController.createTeam);

// Employees Directory & Management
router.get('/employees', authenticateToken, requireRole('super_admin', 'dept_admin', 'officer', 'worker'), HierarchyController.getEmployees);
router.patch('/employees/:id/assignment', authenticateToken, requireRole('super_admin', 'dept_admin', 'officer'), HierarchyController.updateEmployeeAssignment);
router.patch('/employees/:id/status', authenticateToken, requireRole('super_admin', 'dept_admin'), HierarchyController.updateEmployeeStatus);

// SLA Rules
router.get('/sla-rules', authenticateToken, HierarchyController.getSlaRules);
router.post('/sla-rules', authenticateToken, requireRole('super_admin', 'dept_admin'), HierarchyController.saveSlaRule);

export default router;
