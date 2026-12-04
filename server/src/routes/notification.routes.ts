import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { notificationController } from "../controllers/notification.controller.js";

const router = Router();

router.use(authenticate);

router.get("/", notificationController.getAll);
router.get("/unread-count", notificationController.getUnreadCount);
router.patch("/read-all", notificationController.markAllRead);
router.patch("/:id/read", notificationController.markRead);

export default router;