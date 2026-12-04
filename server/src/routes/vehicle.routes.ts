
import { Router } from "express";
import { UserRole } from "../../generated/prisma/client.js";

import { vehicleController } from "../controllers/vehicle.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = Router();

// Admin routes — keep these before /:id routes
router.get(
  "/admin/all",
  authenticate,
  authorize(UserRole.ADMIN),
  vehicleController.getAll
);

router.get(
  "/admin/:id",
  authenticate,
  authorize(UserRole.ADMIN),
  vehicleController.getOne
);

// Create vehicle — Admin only
router.post(
  "/",
  authenticate,
  authorize(UserRole.ADMIN),
  vehicleController.create
);

// Update vehicle — Admin only
router.patch(
  "/:id",
  authenticate,
  authorize(UserRole.ADMIN),
  vehicleController.update
);

// Delete vehicle — Admin only
router.delete(
  "/:id",
  authenticate,
  authorize(UserRole.ADMIN),
  vehicleController.remove
);

// Public routes
router.get("/", vehicleController.getAll);
router.get("/:id", vehicleController.getOne);

export default router;
