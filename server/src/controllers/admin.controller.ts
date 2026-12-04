
import type { Request, Response } from "express";
import {
  getCustomers,
  getDashboardStats,
} from "../services/admin.service.js";

export const adminController = {
  getStats: async (_req: Request, res: Response) => {
    try {
      const stats = await getDashboardStats();

      return res.status(200).json({
        message: "Dashboard statistics fetched successfully",
        stats,
      });
    } catch (error) {
      console.error("Admin dashboard error:", error);
      return res.status(500).json({
        message: "Unable to fetch dashboard statistics",
      });
    }
  },

  getCustomers: async (req: Request, res: Response) => {
    try {
      const page = Math.max(1, Number(req.query.page) || 1);
      const limit = Math.min(
        50,
        Math.max(1, Number(req.query.limit) || 10)
      );

      const result = await getCustomers(page, limit);

      return res.status(200).json({
        message: "Customers fetched successfully",
        ...result,
      });
    } catch (error) {
      console.error("Admin customers error:", error);
      return res.status(500).json({
        message: "Unable to fetch customers",
      });
    }
  },
};
