"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardController = void 0;
const dashboard_model_1 = require("../models/dashboard.model");
const errors_1 = require("../utils/errors");
class DashboardController {
    static getAdminStats = (0, errors_1.catchAsync)(async (req, res) => {
        const stats = await dashboard_model_1.DashboardModel.getAdminStats();
        res.json(stats);
    });
    static getChartStats = (0, errors_1.catchAsync)(async (req, res) => {
        const stats = await dashboard_model_1.DashboardModel.getChartStats();
        res.json(stats);
    });
}
exports.DashboardController = DashboardController;
