"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const workerController_1 = require("../controllers/workerController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Field Worker Endpoints (Require worker role & verified status for actions)
router.get('/tasks', auth_1.authenticateToken, (0, auth_1.requireRole)('worker'), workerController_1.WorkerController.getAssignedTasks);
router.get('/completed', auth_1.authenticateToken, (0, auth_1.requireRole)('worker'), workerController_1.WorkerController.getCompletedTasks);
router.post('/tasks/:id/accept', auth_1.authenticateToken, auth_1.requireVerifiedWorker, workerController_1.WorkerController.acceptTask);
router.post('/tasks/:id/decline', auth_1.authenticateToken, auth_1.requireVerifiedWorker, workerController_1.WorkerController.declineTask);
router.post('/tasks/:id/proof', auth_1.authenticateToken, auth_1.requireVerifiedWorker, workerController_1.WorkerController.uploadProof);
exports.default = router;
