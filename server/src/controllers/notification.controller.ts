import type { Request, Response } from "express";

import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  getUnreadNotificationCount
} from "../services/notification.service.js";

export const notificationController = {
  getAll: async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = res.locals.user.userId;

      const page = Math.max(1, Number(req.query.page) || 1);
      const limit = Math.min(
        50,
        Math.max(1, Number(req.query.limit) || 15)
      );

      const result = await getNotifications(userId, page, limit);

      res.status(200).json({
        message: "Notifications fetched successfully",
        ...result
      });
    } catch (error) {
      console.error("Get notifications error:", error);
      res.status(500).json({
        message: "Failed to fetch notifications"
      });
    }
  },

  getUnreadCount: async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      const count = await getUnreadNotificationCount(
        res.locals.user.userId
      );

      res.status(200).json({ unreadCount: count });
    } catch (error) {
      console.error("Unread count error:", error);
      res.status(500).json({
        message: "Failed to fetch unread count"
      });
    }
  },

  markRead: async (req: Request, res: Response): Promise<void> => {
    try {
      const id = req.params.id;

      if (typeof id !== "string") {
        res.status(400).json({ message: "Invalid notification ID" });
        return;
      }

      const notification = await markNotificationRead(
        id,
        res.locals.user.userId
      );

      if (!notification) {
        res.status(404).json({ message: "Notification not found" });
        return;
      }

      res.status(200).json({
        message: "Notification marked as read",
        notification
      });
    } catch (error) {
      console.error("Mark notification read error:", error);
      res.status(500).json({
        message: "Failed to update notification"
      });
    }
  },

  markAllRead: async (
    req: Request,
    res: Response
  ): Promise<void> => {
    try {
      const result = await markAllNotificationsRead(
        res.locals.user.userId
      );

      res.status(200).json({
        message: "All notifications marked as read",
        updatedCount: result.count
      });
    } catch (error) {
      console.error("Mark all notifications read error:", error);
      res.status(500).json({
        message: "Failed to update notifications"
      });
    }
  }
};