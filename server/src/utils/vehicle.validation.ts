
import { z } from "zod";

const vehicleFields = {
  make: z.string().trim().min(2).max(50),
  model: z.string().trim().min(1).max(50),
  year: z.number().int().min(2000).max(2035),
  registrationNo: z.string().trim().min(4).max(20),

  fuelType: z.enum([
    "PETROL",
    "DIESEL",
    "ELECTRIC",
    "HYBRID",
    "CNG",
  ]),

  transmission: z.enum(["MANUAL", "AUTOMATIC"]),

  seats: z.number().int().min(2).max(20),
  rentPerDay: z.number().positive().max(1000000),

  description: z.string().max(1000).optional(),
  imageUrl: z.string().url().optional(),
  location: z.string().max(150).optional(),

  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
};

const validateCoordinates = <
  T extends {
    latitude?: number;
    longitude?: number;
  }
>(
  data: T
) => {
  return (
    (data.latitude === undefined) ===
    (data.longitude === undefined)
  );
};

export const createVehicleSchema = z
  .object(vehicleFields)
  .refine(validateCoordinates, {
    message: "Latitude and longitude must be provided together",
    path: ["latitude"],
  });

export const updateVehicleSchema = z
  .object(vehicleFields)
  .partial()
  .extend({
    status: z
      .enum(["AVAILABLE", "BOOKED", "IN_TRIP", "MAINTENANCE"])
      .optional(),
  })
  .refine(validateCoordinates, {
    message: "Latitude and longitude must be provided together",
    path: ["latitude"],
  });

export const vehicleQuerySchema = z
  .object({
    search: z.string().optional(),

    fuelType: z
      .enum(["PETROL", "DIESEL", "ELECTRIC", "HYBRID", "CNG"])
      .optional(),

    transmission: z.enum(["MANUAL", "AUTOMATIC"]).optional(),

    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),

    minYear: z.coerce.number().int().optional(),
    maxYear: z.coerce.number().int().optional(),

    seats: z.coerce.number().int().min(2).optional(),

    sortBy: z
      .enum(["rentPerDay", "year", "createdAt"])
      .default("createdAt"),

    order: z.enum(["asc", "desc"]).default("desc"),

    page: z.coerce.number().int().positive().default(1),

    limit: z.coerce.number().int().min(1).max(50).default(10),
  })
  .refine(
    (data) =>
      data.minPrice === undefined ||
      data.maxPrice === undefined ||
      data.minPrice <= data.maxPrice,
    {
      message: "Minimum price cannot exceed maximum price",
      path: ["minPrice"],
    }
  );

export type CreateVehicleInput = z.infer<
  typeof createVehicleSchema
>;

export type UpdateVehicleInput = z.infer<
  typeof updateVehicleSchema
>;

export type VehicleQuery = z.infer<
  typeof vehicleQuerySchema
>;
