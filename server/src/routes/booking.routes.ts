
import { Router } from "express";
import { UserRole } from "../../generated/prisma/client.js";

import { bookingController } from "../controllers/booking.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = Router();

// All booking routes require authentication
router.use(authenticate);

// Admin routes
router.get(
  "/admin/all",
  authorize(UserRole.ADMIN),
  bookingController.getAll
);

router.patch(
  "/admin/:id/status",
  authorize(UserRole.ADMIN),
  bookingController.updateStatus
);

// Customer routes
router.post("/", bookingController.create);

router.get("/my", bookingController.getMine);

router.patch("/:id/cancel", bookingController.cancel);

// Get one booking — customer can access their own; admin can access any
router.get("/:id", bookingController.getOne);

export default router;
