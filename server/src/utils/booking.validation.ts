
import { z } from "zod";

export const createBookingSchema = z
  .object({
    vehicleId: z.string().uuid(),

    startDate: z.coerce.date(),

    endDate: z.coerce.date(),

    pickupLocation: z.string().trim().max(150).optional(),

    dropoffLocation: z.string().trim().max(150).optional(),
  })
  .refine((data) => data.startDate > new Date(), {
    message: "Pickup date must be in the future",
    path: ["startDate"],
  })
  .refine((data) => data.endDate > data.startDate, {
    message: "Drop-off date must be after pickup date",
    path: ["endDate"],
  });

export const updateBookingStatusSchema = z.object({
  status: z.enum([
    "CONFIRMED",
    "ACTIVE",
    "COMPLETED",
    "CANCELLED",
    "REJECTED",
  ]),
});

export const bookingQuerySchema = z.object({
  status: z
    .enum([
      "PENDING",
      "CONFIRMED",
      "ACTIVE",
      "COMPLETED",
      "CANCELLED",
      "REJECTED",
    ])
    .optional(),

  page: z.coerce.number().int().positive().default(1),

  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export type CreateBookingInput = z.infer<
  typeof createBookingSchema
>;

export type UpdateBookingStatusInput = z.infer<
  typeof updateBookingStatusSchema
>;

export type BookingQuery = z.infer<
  typeof bookingQuerySchema
>;
