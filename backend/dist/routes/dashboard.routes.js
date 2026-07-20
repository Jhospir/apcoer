"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const dashboard_controller_1 = require("../controllers/dashboard.controller");
const router = (0, express_1.Router)();
router.get('/admin/stats', dashboard_controller_1.DashboardController.getAdminStats);
router.get('/stats/graficos', dashboard_controller_1.DashboardController.getChartStats);
exports.default = router;
