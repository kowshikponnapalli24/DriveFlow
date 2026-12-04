
import { prisma } from "../config/prisma.js";

export const getDashboardStats = async () => {
  const [
    totalVehicles,
    availableVehicles,
    totalBookings,
    totalCustomers,
    revenueResult,
    pendingBookings,
    confirmedBookings,
    activeBookings,
    completedBookings,
    recentBookings,
  ] = await Promise.all([
    prisma.vehicle.count({ where: { isActive: true } }),
    prisma.vehicle.count({
      where: { isActive: true, status: "AVAILABLE" },
    }),
    prisma.booking.count(),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.booking.aggregate({
      where: { status: "COMPLETED" },
      _sum: { totalPrice: true },
    }),
    prisma.booking.count({ where: { status: "PENDING" } }),
    prisma.booking.count({ where: { status: "CONFIRMED" } }),
    prisma.booking.count({ where: { status: "ACTIVE" } }),
    prisma.booking.count({ where: { status: "COMPLETED" } }),
    prisma.booking.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        vehicle: {
          select: { id: true, make: true, model: true, year: true },
        },
      },
    }),
  ]);

  return {
    totalVehicles,
    availableVehicles,
    totalBookings,
    totalCustomers,
    completedRevenue: Number(revenueResult._sum.totalPrice ?? 0),
    bookingStatuses: {
      pending: pendingBookings,
      confirmed: confirmedBookings,
      active: activeBookings,
      completed: completedBookings,
    },
    recentBookings,
  };
};

export const getCustomers = async (page: number, limit: number) => {
  const skip = (page - 1) * limit;

  const [customers, total] = await prisma.$transaction([
    prisma.user.findMany({
      where: { role: "CUSTOMER" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        createdAt: true,
        _count: {
          select: { bookings: true },
        },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
  ]);

  return {
    customers,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};
