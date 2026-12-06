
import { prisma } from "../config/prisma.js";
import { invalidateVehicleListCache } from "./vehicle.service.js";

interface CreateReviewInput {
  bookingId: string;
  rating: number;
  comment?: string;
}

export const createReview = async (
  userId: string,
  data: CreateReviewInput
) => {
  const booking = await prisma.booking.findFirst({
    where: {
      id: data.bookingId,
      userId,
      status: "COMPLETED",
    },
    include: {
      review: true,
    },
  });

  if (!booking) {
    throw new Error(
      "Only completed bookings belonging to you can be reviewed"
    );
  }

  if (booking.review) {
    throw new Error("This booking has already been reviewed");
  }

  const review = await prisma.review.create({
    data: {
      userId,
      vehicleId: booking.vehicleId,
      bookingId: booking.id,
      rating: data.rating,
      comment: data.comment ?? "",
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  await invalidateVehicleListCache();
  return review;
};

export const getVehicleReviews = async (
  vehicleId: string,
  page = 1,
  limit = 10
) => {
  const [reviews, total, aggregate] = await prisma.$transaction([
    prisma.review.findMany({
      where: { vehicleId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),

    prisma.review.count({
      where: { vehicleId },
    }),

    prisma.review.aggregate({
      where: { vehicleId },
      _avg: { rating: true },
    }),
  ]);

  return {
    reviews,
    averageRating: Number(
      (aggregate._avg.rating ?? 0).toFixed(1)
    ),
    totalReviews: total,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};
