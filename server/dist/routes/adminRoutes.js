"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const adminController_1 = require("../controllers/adminController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Department & Super Admin Endpoints
router.get('/workload', auth_1.authenticateToken, (0, auth_1.requireRole)('admin'), adminController_1.AdminController.getWorkloadOverview);
router.get('/accreditations', auth_1.authenticateToken, (0, auth_1.requireRole)('admin'), adminController_1.AdminController.getPendingAccreditations);
router.post('/accreditations/:userId/approve', auth_1.authenticateToken, (0, auth_1.requireRole)('admin'), adminController_1.AdminController.approveAccreditation);
router.get('/audit-logs', auth_1.authenticateToken, (0, auth_1.requireRole)('admin'), adminController_1.AdminController.getAuditLogs);
exports.default = router;
