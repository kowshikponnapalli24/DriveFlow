import { prisma } from "../config/prisma.js";
import { emitToUser } from "../config/socket.js";

interface CreateNotificationInput {
  userId: string;
  title: string;
  message: string;
  type: "BOOKING_CREATED" | "BOOKING_STATUS" | "REVIEW_RECEIVED" | "SYSTEM";
  relatedId?: string;
}

export const createNotification = async (
  data: CreateNotificationInput
) => {
  const notification = await prisma.notification.create({
    data
  });

  emitToUser(data.userId, "notification:new", notification);

  return notification;
};

export const notifyAdmins = async (
  title: string,
  message: string,
  type: "BOOKING_CREATED" | "BOOKING_STATUS" | "REVIEW_RECEIVED" | "SYSTEM",
  relatedId?: string
) => {
  const admins = await prisma.user.findMany({
    where: { role: "ADMIN" },
    select: { id: true }
  });

  return Promise.all(
    admins.map((admin) =>
      createNotification({
        userId: admin.id,
        title,
        message,
        type,
        relatedId
      })
    )
  );
};

export const getNotifications = async (
  userId: string,
  page = 1,
  limit = 15
) => {
  const [notifications, total, unreadCount] =
    await prisma.$transaction([
      prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit
      }),
      prisma.notification.count({
        where: { userId }
      }),
      prisma.notification.count({
        where: { userId, isRead: false }
      })
    ]);

  return {
    notifications,
    unreadCount,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  };
};

export const markNotificationRead = async (
  id: string,
  userId: string
) => {
  const notification = await prisma.notification.findFirst({
    where: { id, userId }
  });

  if (!notification) return null;

  return prisma.notification.update({
    where: { id },
    data: { isRead: true }
  });
};

export const markAllNotificationsRead = async (
  userId: string
) => {
  return prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true }
  });
};

export const getUnreadNotificationCount = async (
  userId: string
) => {
  return prisma.notification.count({
    where: { userId, isRead: false }
  });
};