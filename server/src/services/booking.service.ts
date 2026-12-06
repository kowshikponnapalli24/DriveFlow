
import { prisma } from "../config/prisma.js";
import { invalidateVehicleListCache } from "./vehicle.service.js";
import type {
  CreateBookingInput,
  BookingQuery,
} from "../utils/booking.validation.js";

export const createBooking = async (
  userId: string,
  data: CreateBookingInput
) => {
  const booking = await prisma.$transaction(async (tx) => {
    const vehicle = await tx.vehicle.findFirst({
      where: {
        id: data.vehicleId,
        isActive: true,
        status: "AVAILABLE",
      },
    });

    if (!vehicle) {
      throw new Error("VEHICLE_NOT_AVAILABLE");
    }

    const conflictingBooking = await tx.booking.findFirst({
      where: {
        vehicleId: data.vehicleId,
        status: {
          notIn: ["CANCELLED", "REJECTED"],
        },
        startDate: {
          lt: data.endDate,
        },
        endDate: {
          gt: data.startDate,
        },
      },
    });

    if (conflictingBooking) {
      throw new Error("VEHICLE_ALREADY_BOOKED");
    }

    const millisecondsPerDay = 1000 * 60 * 60 * 24;

    const rentalDays = Math.ceil(
      (data.endDate.getTime() - data.startDate.getTime()) /
        millisecondsPerDay
    );

    const totalPrice = Number(vehicle.rentPerDay) * rentalDays;

    return tx.booking.create({
      data: {
        userId,
        vehicleId: data.vehicleId,
        startDate: data.startDate,
        endDate: data.endDate,
        totalPrice,
        pickupLocation: data.pickupLocation,
        dropoffLocation: data.dropoffLocation,
        status: "PENDING",
      },
      include: {
        vehicle: true,
      },
    });
  });

  await invalidateVehicleListCache();
  return booking;
};

export const getMyBookings = async (userId: string) => {
  return prisma.booking.findMany({
    where: {
      userId,
    },
    include: {
      vehicle: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

export const getBookingById = async (
  bookingId: string,
  userId?: string
) => {
  return prisma.booking.findFirst({
    where: {
      id: bookingId,
      ...(userId ? { userId } : {}),
    },
    include: {
      vehicle: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
        },
      },
    },
  });
};

export const cancelBooking = async (
  bookingId: string,
  userId: string
) => {
  const booking = await prisma.booking.findFirst({
    where: {
      id: bookingId,
      userId,
    },
  });

  if (!booking) {
    return null;
  }

  if (
    booking.status !== "PENDING" &&
    booking.status !== "CONFIRMED"
  ) {
    throw new Error("BOOKING_CANNOT_BE_CANCELLED");
  }

  const updatedBooking = await prisma.booking.update({
    where: {
      id: bookingId,
    },
    data: {
      status: "CANCELLED",
    },
    include: {
      vehicle: true,
    },
  });

  await invalidateVehicleListCache();
  return updatedBooking;
};

export const getAllBookings = async (
  filters: BookingQuery
) => {
  const where = {
    ...(filters.status ? { status: filters.status } : {}),
  };

  const skip = (filters.page - 1) * filters.limit;

  const [bookings, total] = await prisma.$transaction([
    prisma.booking.findMany({
      where,
      include: {
        vehicle: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: filters.limit,
    }),

    prisma.booking.count({
      where,
    }),
  ]);

  return {
    data: bookings,
    pagination: {
      total,
      page: filters.page,
      limit: filters.limit,
      totalPages: Math.ceil(total / filters.limit),
    },
  };
};

export const updateBookingStatus = async (
  bookingId: string,
  status:
    | "CONFIRMED"
    | "ACTIVE"
    | "COMPLETED"
    | "CANCELLED"
    | "REJECTED"
) => {
  const booking = await prisma.booking.findUnique({
    where: {
      id: bookingId,
    },
  });

  if (!booking) {
    return null;
  }

  const allowedTransitions: Record<string, string[]> = {
    PENDING: ["CONFIRMED", "REJECTED", "CANCELLED"],
    CONFIRMED: ["ACTIVE", "CANCELLED"],
    ACTIVE: ["COMPLETED"],
    COMPLETED: [],
    CANCELLED: [],
    REJECTED: [],
  };

  if (!allowedTransitions[booking.status]?.includes(status)) {
    throw new Error("INVALID_BOOKING_STATUS_TRANSITION");
  }

  const updatedBooking = await prisma.booking.update({
    where: {
      id: bookingId,
    },
    data: {
      status,
    },
    include: {
      vehicle: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
        },
      },
    },
  });

  await invalidateVehicleListCache();
  return updatedBooking;
};
