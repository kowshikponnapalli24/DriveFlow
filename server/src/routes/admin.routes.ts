
import { Router } from "express";
import { UserRole } from "../../generated/prisma/client.js";
import { adminController } from "../controllers/admin.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = Router();

router.use(authenticate, authorize(UserRole.ADMIN));

router.get("/stats", adminController.getStats);
router.get("/customers", adminController.getCustomers);

export default router;
