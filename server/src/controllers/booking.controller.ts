
import type { Request, Response } from "express";

import {
  createBookingSchema,
  updateBookingStatusSchema,
  bookingQuerySchema,
} from "../utils/booking.validation.js";

import {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
  getAllBookings,
  updateBookingStatus,
} from "../services/booking.service.js";

import {
  emitToAdmins,
  emitToUser,
  emitToAll,
} from "../config/socket.js";

import {
  createNotification,
  notifyAdmins,
} from "../services/notification.service.js";

const getBookingId = (req: Request): string | null => {
  const id = req.params.id;
  return typeof id === "string" ? id : null;
};

export const bookingController = {
  // Create a new booking
  create: async (req: Request, res: Response): Promise<void> => {
    try {
      const parsed = createBookingSchema.safeParse(req.body);

      if (!parsed.success) {
        res.status(400).json({
          message: "Validation failed",
          errors: parsed.error.flatten(),
        });
        return;
      }

      const userId = res.locals.user.userId;

      const booking = await createBooking(userId, parsed.data);

      // Create database notifications for admins
      await notifyAdmins(
        "New booking received",
        "A customer has submitted a new vehicle booking.",
        "BOOKING_CREATED",
        booking.id
      );

      // Create database notification for the customer
      await createNotification({
        userId,
        title: "Booking submitted",
        message: "Your booking request has been submitted successfully.",
        type: "BOOKING_CREATED",
        relatedId: booking.id
      });

      // Notify all admins about the new booking (Socket.IO)
      emitToAdmins("booking:created", {
        booking,
        message: "A new booking has been created",
      });

      // Notify the customer who created the booking (Socket.IO)
      emitToUser(userId, "booking:created", {
        booking,
        message: "Your booking has been submitted",
      });

      // Notify connected clients that vehicle availability may have changed
      emitToAll("vehicles:updated", {
        action: "booking-created",
        vehicleId: booking.vehicleId,
      });

      res.status(201).json({
        message: "Booking created successfully",
        data: booking,
      });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === "VEHICLE_NOT_AVAILABLE") {
          res.status(404).json({
            message: "Vehicle not found or unavailable",
          });
          return;
        }

        if (error.message === "VEHICLE_ALREADY_BOOKED") {
          res.status(409).json({
            message: "Vehicle is already booked for these dates",
          });
          return;
        }
      }

      console.error("Create booking error:", error);

      res.status(500).json({
        message: "Failed to create booking",
      });
    }
  },

  // Get logged-in customer's bookings
  getMine: async (_req: Request, res: Response): Promise<void> => {
    try {
      const userId = res.locals.user.userId;
      const bookings = await getMyBookings(userId);

      res.status(200).json({
        message: "Your bookings fetched successfully",
        data: bookings,
      });
    } catch (error) {
      console.error("Get my bookings error:", error);

      res.status(500).json({
        message: "Failed to fetch bookings",
      });
    }
  },

  // Get a single booking
  getOne: async (req: Request, res: Response): Promise<void> => {
    try {
      const id = getBookingId(req);

      if (!id) {
        res.status(400).json({
          message: "Invalid booking ID",
        });
        return;
      }

      const user = res.locals.user;
      const isAdmin = user.role === "ADMIN";

      const booking = await getBookingById(
        id,
        isAdmin ? undefined : user.userId
      );

      if (!booking) {
        res.status(404).json({
          message: "Booking not found",
        });
        return;
      }

      res.status(200).json({
        message: "Booking fetched successfully",
        data: booking,
      });
    } catch (error) {
      console.error("Get booking error:", error);

      res.status(500).json({
        message: "Failed to fetch booking",
      });
    }
  },

  // Cancel a booking
  cancel: async (req: Request, res: Response): Promise<void> => {
    try {
      const id = getBookingId(req);

      if (!id) {
        res.status(400).json({
          message: "Invalid booking ID",
        });
        return;
      }

      const userId = res.locals.user.userId;
      const booking = await cancelBooking(id, userId);

      if (!booking) {
        res.status(404).json({
          message: "Booking not found",
        });
        return;
      }

      res.status(200).json({
        message: "Booking cancelled successfully",
        data: booking,
      });
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === "BOOKING_CANNOT_BE_CANCELLED"
      ) {
        res.status(400).json({
          message: "This booking cannot be cancelled",
        });
        return;
      }

      console.error("Cancel booking error:", error);

      res.status(500).json({
        message: "Failed to cancel booking",
      });
    }
  },

  // Get all bookings (Admin)
  getAll: async (req: Request, res: Response): Promise<void> => {
    try {
      const parsed = bookingQuerySchema.safeParse(req.query);

      if (!parsed.success) {
        res.status(400).json({
          message: "Invalid query parameters",
          errors: parsed.error.flatten(),
        });
        return;
      }

      const result = await getAllBookings(parsed.data);

      res.status(200).json({
        message: "Bookings fetched successfully",
        ...result,
      });
    } catch (error) {
      console.error("Get all bookings error:", error);

      res.status(500).json({
        message: "Failed to fetch bookings",
      });
    }
  },

  // Update booking status (Admin)
  updateStatus: async (req: Request, res: Response): Promise<void> => {
    try {
      const id = getBookingId(req);

      if (!id) {
        res.status(400).json({
          message: "Invalid booking ID",
        });
        return;
      }

      const parsed = updateBookingStatusSchema.safeParse(req.body);

      if (!parsed.success) {
        res.status(400).json({
          message: "Invalid booking status",
          errors: parsed.error.flatten(),
        });
        return;
      }

      const updatedBooking = await updateBookingStatus(
        id,
        parsed.data.status
      );

      if (!updatedBooking) {
        res.status(404).json({
          message: "Booking not found",
        });
        return;
      }

      // Create database notification for the customer
      await createNotification({
        userId: updatedBooking.userId,
        title: "Booking status updated",
        message: `Your booking status is now ${updatedBooking.status}.`,
        type: "BOOKING_STATUS",
        relatedId: updatedBooking.id
      });

      // Notify admins about the status update (Socket.IO)
      emitToAdmins("booking:status-updated", {
        booking: updatedBooking,
      });

      // Notify the customer about their booking status (Socket.IO)
      emitToUser(updatedBooking.userId, "booking:status-updated", {
        booking: updatedBooking,
        message: `Your booking status is now ${updatedBooking.status}`,
      });

      // Notify connected clients about vehicle availability changes
      emitToAll("vehicles:updated", {
        action: "booking-status-updated",
        vehicleId: updatedBooking.vehicleId,
      });

      res.status(200).json({
        message: "Booking status updated successfully",
        data: updatedBooking,
      });
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === "INVALID_BOOKING_STATUS_TRANSITION"
      ) {
        res.status(400).json({
          message: "Invalid booking status transition",
        });
        return;
      }

      console.error("Update booking status error:", error);

      res.status(500).json({
        message: "Failed to update booking status",
      });
    }
  },
};
