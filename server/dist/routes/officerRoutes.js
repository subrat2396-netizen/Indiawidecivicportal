"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const officerController_1 = require("../controllers/officerController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Municipal Officer & Admin Triage/Dispatch Endpoints
router.get('/triage', auth_1.authenticateToken, (0, auth_1.requireRole)('officer', 'admin'), officerController_1.OfficerController.getTriageQueue);
router.post('/problems/:id/dispatch', auth_1.authenticateToken, (0, auth_1.requireRole)('officer', 'admin'), officerController_1.OfficerController.verifyAndDispatch);
router.post('/problems/:id/reject', auth_1.authenticateToken, (0, auth_1.requireRole)('officer', 'admin'), officerController_1.OfficerController.rejectProblem);
router.get('/workers', auth_1.authenticateToken, (0, auth_1.requireRole)('officer', 'admin'), officerController_1.OfficerController.getAvailableWorkers);
exports.default = router;
