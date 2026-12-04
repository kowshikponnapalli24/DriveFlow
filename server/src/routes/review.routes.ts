import { Router } from "express";

import { reviewController } from "../controllers/review.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/vehicles/:vehicleId", reviewController.getForVehicle);

router.post(
  "/",
  authenticate,
  reviewController.create
);

export default router;