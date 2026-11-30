"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const cityController_1 = require("../controllers/cityController");
const router = (0, express_1.Router)();
router.get('/', cityController_1.CityController.getCities);
router.get('/:id', cityController_1.CityController.getCityById);
router.post('/validate-location', cityController_1.CityController.validateProblemLocation);
exports.default = router;
