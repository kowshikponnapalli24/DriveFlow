
import { prisma } from "../config/prisma.js";
import { redisClient } from "../config/redis.js";
import type {
  CreateVehicleInput,
  UpdateVehicleInput,
  VehicleQuery,
} from "../utils/vehicle.validation.js";

const VEHICLE_CACHE_PREFIX = "driveflow:vehicles:list:";
const VEHICLE_CACHE_VERSION_KEY = "driveflow:vehicles:version";
const VEHICLE_CACHE_TTL = 60;

const getCacheVersion = async () => {
  if (!redisClient.isReady) {
    return null;
  }

  try {
    let version = await redisClient.get(VEHICLE_CACHE_VERSION_KEY);

    if (!version) {
      await redisClient.set(VEHICLE_CACHE_VERSION_KEY, "1");
      version = "1";
    }

    return version;
  } catch (error) {
    console.error("Redis cache version error:", error);
    return null;
  }
};

// Exported so booking.service.ts and review.service.ts can use it.
export const invalidateVehicleListCache = async () => {
  try {
    if (!redisClient.isReady) return;

    await redisClient.incr(VEHICLE_CACHE_VERSION_KEY);
  } catch (error) {
    console.error(
      "Vehicle cache invalidation failed:",
      error instanceof Error ? error.message : error
    );
  }
};

export const createVehicle = async (data: CreateVehicleInput) => {
  const vehicle = await prisma.vehicle.create({
    data,
  });

  await invalidateVehicleListCache();

  return vehicle;
};

export const getVehicles = async (
  filters: VehicleQuery,
  isAdmin = false
) => {
  const version = await getCacheVersion();

  const cacheKey = version
    ? VEHICLE_CACHE_PREFIX +
      version +
      ":" +
      (isAdmin ? "admin:" : "customer:") +
      JSON.stringify(filters)
    : null;

  if (cacheKey && redisClient.isReady) {
    try {
      const cached = await redisClient.get(cacheKey);

      if (cached) {
        console.log("Vehicle listing cache hit");
        return JSON.parse(cached);
      }
    } catch (error) {
      console.error("Vehicle cache read error:", error);
    }
  }

  console.log("Vehicle listing cache miss");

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
    limit,
  } = filters;

  const where = {
    isActive: true,
    status: isAdmin ? undefined : ("AVAILABLE" as const),

    ...(search && {
      OR: [
        {
          make: {
            contains: search,
            mode: "insensitive" as const,
          },
        },
        {
          model: {
            contains: search,
            mode: "insensitive" as const,
          },
        },
      ],
    }),

    ...(fuelType && { fuelType }),
    ...(transmission && { transmission }),
    ...(seats && { seats: { gte: seats } }),

    ...((minPrice !== undefined || maxPrice !== undefined) && {
      rentPerDay: {
        ...(minPrice !== undefined && { gte: minPrice }),
        ...(maxPrice !== undefined && { lte: maxPrice }),
      },
    }),

    ...((minYear !== undefined || maxYear !== undefined) && {
      year: {
        ...(minYear !== undefined && { gte: minYear }),
        ...(maxYear !== undefined && { lte: maxYear }),
      },
    }),
  };

  const [vehicles, total] = await prisma.$transaction([
    prisma.vehicle.findMany({
      where,
      include: {
        reviews: {
          select: {
            rating: true,
          },
        },
      },
      orderBy: {
        [sortBy]: order,
      },
      skip: (page - 1) * limit,
      take: limit,
    }),

    prisma.vehicle.count({ where }),
  ]);

  const result = {
    vehicles,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };

  if (cacheKey && redisClient.isReady) {
    try {
      await redisClient.setEx(
        cacheKey,
        VEHICLE_CACHE_TTL,
        JSON.stringify(result)
      );
    } catch (error) {
      console.error("Vehicle cache write error:", error);
    }
  }

  return result;
};

export const getVehicleById = async (
  id: string,
  isAdmin = false
) => {
  return prisma.vehicle.findFirst({
    where: {
      id,
      isActive: isAdmin ? undefined : true,
      status: isAdmin ? undefined : "AVAILABLE",
    },

    include: {
      _count: {
        select: {
          reviews: true,
          bookings: true,
        },
      },

      reviews: {
        select: {
          rating: true,
        },
      },
    },
  });
};

export const updateVehicle = async (
  id: string,
  data: UpdateVehicleInput
) => {
  const existing = await prisma.vehicle.findFirst({
    where: { id, isActive: true },
  });

  if (!existing) {
    return null;
  }

  const vehicle = await prisma.vehicle.update({
    where: { id },
    data,
  });

  await invalidateVehicleListCache();

  return vehicle;
};

export const deleteVehicle = async (id: string) => {
  const existing = await prisma.vehicle.findFirst({
    where: { id, isActive: true },
  });

  if (!existing) {
    return null;
  }

  const vehicle = await prisma.vehicle.update({
    where: { id },
    data: { isActive: false },
  });

  await invalidateVehicleListCache();

  return vehicle;
};
