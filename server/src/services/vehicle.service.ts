
import { prisma } from "../config/prisma.js";
import {
  CreateVehicleInput,
  UpdateVehicleInput,
  VehicleQuery
} from "../utils/vehicle.validation.js";

export const createVehicle = async (data: CreateVehicleInput) => {
  return prisma.vehicle.create({
    data
  });
};

export const getVehicles = async (
  filters: VehicleQuery,
  isAdmin = false
) => {
  const {
    search,
    fuelType,
    transmission,
    minPrice,
    maxPrice,
    minYear,
    maxYear,
    seats,
    sortBy,
    order,
    page,
    limit
  } = filters;

  const where = {
    isActive: true,
    status: isAdmin ? undefined : "AVAILABLE" as const,

    ...(search && {
      OR: [
        { make: { contains: search, mode: "insensitive" as const } },
        { model: { contains: search, mode: "insensitive" as const } }
      ]
    }),

    ...(fuelType && { fuelType }),
    ...(transmission && { transmission }),
    ...(seats && { seats: { gte: seats } }),

    ...((minPrice !== undefined || maxPrice !== undefined) && {
      rentPerDay: {
        ...(minPrice !== undefined && { gte: minPrice }),
        ...(maxPrice !== undefined && { lte: maxPrice })
      }
    }),

    ...((minYear !== undefined || maxYear !== undefined) && {
      year: {
        ...(minYear !== undefined && { gte: minYear }),
        ...(maxYear !== undefined && { lte: maxYear })
      }
    })
  };

  const [vehicles, total] = await prisma.$transaction([
    prisma.vehicle.findMany({
      where,

      // Include review ratings for calculating vehicle average ratings
      include: {
        reviews: {
          select: {
            rating: true
          }
        }
      },

      orderBy: { [sortBy]: order },
      skip: (page - 1) * limit,
      take: limit
    }),

    prisma.vehicle.count({ where })
  ]);

  return {
    vehicles,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  };
};

export const getVehicleById = async (
  id: string,
  isAdmin = false
) => {
  return prisma.vehicle.findFirst({
    where: {
      id,
      isActive: isAdmin ? undefined : true,
      status: isAdmin ? undefined : "AVAILABLE"
    },

    include: {
      _count: {
        select: {
          reviews: true,
          bookings: true
        }
      },

      // Include individual review ratings
      reviews: {
        select: {
          rating: true
        }
      }
    }
  });
};

export const updateVehicle = async (
  id: string,
  data: UpdateVehicleInput
) => {
  const existing = await prisma.vehicle.findFirst({
    where: { id, isActive: true }
  });

  if (!existing) {
    return null;
  }

  return prisma.vehicle.update({
    where: { id },
    data
  });
};

export const deleteVehicle = async (id: string) => {
  const existing = await prisma.vehicle.findFirst({
    where: { id, isActive: true }
  });

  if (!existing) {
    return null;
  }

  return prisma.vehicle.update({
    where: { id },
    data: { isActive: false }
  });
};
