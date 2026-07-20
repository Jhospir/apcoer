import { Request, Response } from 'express';
import { DashboardModel } from '../models/dashboard.model';
import { catchAsync } from '../utils/errors';

export class DashboardController {
  static getAdminStats = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const stats = await DashboardModel.getAdminStats();
    res.json(stats);
  });

  static getChartStats = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const stats = await DashboardModel.getChartStats();
    res.json(stats);
  });
}
