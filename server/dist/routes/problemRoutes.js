"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const problemController_1 = require("../controllers/problemController");
const duplicateController_1 = require("../controllers/duplicateController");
const auth_1 = require("../middleware/auth");
const validation_1 = require("../middleware/validation");
const router = (0, express_1.Router)();
// Public / Citizen Problem Endpoints
router.get('/', auth_1.optionalAuth, problemController_1.ProblemController.getProblems);
router.post('/check-duplicates', duplicateController_1.DuplicateController.checkDuplicates);
router.post('/', auth_1.authenticateToken, (0, validation_1.validateBody)(problemController_1.createProblemSchema), problemController_1.ProblemController.createProblem);
router.get('/:id', auth_1.optionalAuth, problemController_1.ProblemController.getProblemById);
router.post('/:id/upvote', auth_1.authenticateToken, problemController_1.ProblemController.toggleUpvote);
router.post('/:id/reopen', auth_1.authenticateToken, problemController_1.ProblemController.requestReopening);
router.post('/:id/rating', auth_1.authenticateToken, problemController_1.ProblemController.submitRating);
// Administrative Problem Merge
router.post('/merge', auth_1.authenticateToken, (0, auth_1.requireRole)('officer', 'admin'), duplicateController_1.DuplicateController.mergeReports);
exports.default = router;
