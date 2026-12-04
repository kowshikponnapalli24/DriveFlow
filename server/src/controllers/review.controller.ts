
import type { Request, Response } from "express";

import {
  createReviewSchema,
  reviewQuerySchema
} from "../utils/review.validation.js";

import {
  createReview,
  getVehicleReviews
} from "../services/review.service.js";

import {
  createNotification,
  notifyAdmins
} from "../services/notification.service.js";

export const reviewController = {
  create: async (req: Request, res: Response): Promise<void> => {
    try {
      const parsed = createReviewSchema.safeParse(req.body);

      if (!parsed.success) {
        res.status(400).json({
          message: "Validation failed",
          errors: parsed.error.flatten()
        });
        return;
      }

      const userId = res.locals.user.userId;

      const review = await createReview(userId, parsed.data);

      await notifyAdmins(
        "New customer review",
        `${review.user.name} submitted a ${review.rating}-star vehicle review.`,
        "REVIEW_RECEIVED",
        review.vehicleId
      );

      await createNotification({
        userId,
        title: "Review submitted",
        message: "Thank you for sharing your vehicle rental experience.",
        type: "REVIEW_RECEIVED",
        relatedId: review.vehicleId
      });

      res.status(201).json({
        message: "Review submitted successfully",
        review
      });
    } catch (error: any) {
      if (error.code === "P2002") {
        res.status(409).json({
          message: "This booking has already been reviewed"
        });
        return;
      }

      if (
        error instanceof Error &&
        (
          error.message.includes("Only completed") ||
          error.message.includes("already been reviewed")
        )
      ) {
        res.status(400).json({ message: error.message });
        return;
      }

      console.error("Create review error:", error);
      res.status(500).json({
        message: "Failed to submit review"
      });
    }
  },

  getForVehicle: async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      const vehicleId = req.params.vehicleId;

      if (typeof vehicleId !== "string") {
        res.status(400).json({ message: "Invalid vehicle ID" });
        return;
      }

      const parsed = reviewQuerySchema.safeParse(req.query);

      if (!parsed.success) {
        res.status(400).json({
          message: "Invalid query parameters",
          errors: parsed.error.flatten()
        });
        return;
      }

      const result = await getVehicleReviews(
        vehicleId,
        parsed.data.page,
        parsed.data.limit
      );

      res.status(200).json({
        message: "Reviews fetched successfully",
        ...result
      });
    } catch (error) {
      console.error("Get reviews error:", error);
      res.status(500).json({
        message: "Failed to fetch reviews"
      });
    }
  }
};