"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const analyticsController_1 = require("../controllers/analyticsController");
const router = (0, express_1.Router)();
router.get('/', analyticsController_1.AnalyticsController.getCityMetrics);
router.get('/:cityId', analyticsController_1.AnalyticsController.getCityMetrics);
exports.default = router;
