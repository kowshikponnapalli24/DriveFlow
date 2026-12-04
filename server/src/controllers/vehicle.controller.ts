
import type { Request, Response } from "express";

import {
  createVehicleSchema,
  updateVehicleSchema,
  vehicleQuerySchema,
} from "../utils/vehicle.validation.js";

import {
  createVehicle,
  getVehicles,
  getVehicleById,
  updateVehicle,
  deleteVehicle,
} from "../services/vehicle.service.js";

import { emitToAll } from "../config/socket.js";

const getVehicleId = (req: Request): string | null => {
  const id = req.params.id;
  return typeof id === "string" ? id : null;
};

const isAdmin = (res: Response): boolean => {
  return res.locals.user?.role === "ADMIN";
};

export const vehicleController = {
  // Create a vehicle
  create: async (req: Request, res: Response): Promise<void> => {
    try {
      const parsed = createVehicleSchema.safeParse(req.body);

      if (!parsed.success) {
        res.status(400).json({
          message: "Validation failed",
          errors: parsed.error.flatten(),
        });
        return;
      }

      const vehicle = await createVehicle(parsed.data);

      // Notify all connected clients after successful creation
      emitToAll("vehicles:updated", {
        action: "created",
        vehicleId: vehicle.id,
      });

      res.status(201).json({
        message: "Vehicle created successfully",
        data: vehicle,
      });
    } catch (error: any) {
      if (error.code === "P2002") {
        res.status(409).json({
          message: "Vehicle registration number already exists",
        });
        return;
      }

      console.error("Create vehicle error:", error);

      res.status(500).json({
        message: "Failed to create vehicle",
      });
    }
  },

  // Get all vehicles
  getAll: async (req: Request, res: Response): Promise<void> => {
    try {
      const parsed = vehicleQuerySchema.safeParse(req.query);

      if (!parsed.success) {
        res.status(400).json({
          message: "Invalid query parameters",
          errors: parsed.error.flatten(),
        });
        return;
      }

      const admin = isAdmin(res);
      const result = await getVehicles(parsed.data, admin);

      res.status(200).json({
        message: "Vehicles fetched successfully",
        ...result,
      });
    } catch (error) {
      console.error("Get vehicles error:", error);

      res.status(500).json({
        message: "Failed to fetch vehicles",
      });
    }
  },

  // Get vehicle by ID
  getOne: async (req: Request, res: Response): Promise<void> => {
    try {
      const id = getVehicleId(req);

      if (!id) {
        res.status(400).json({
          message: "Invalid vehicle ID",
        });
        return;
      }

      const vehicle = await getVehicleById(id, isAdmin(res));

      if (!vehicle) {
        res.status(404).json({
          message: "Vehicle not found",
        });
        return;
      }

      res.status(200).json({
        message: "Vehicle fetched successfully",
        data: vehicle,
      });
    } catch (error) {
      console.error("Get vehicle error:", error);

      res.status(500).json({
        message: "Failed to fetch vehicle",
      });
    }
  },

  // Update vehicle
  update: async (req: Request, res: Response): Promise<void> => {
    try {
      const id = getVehicleId(req);

      if (!id) {
        res.status(400).json({
          message: "Invalid vehicle ID",
        });
        return;
      }

      const parsed = updateVehicleSchema.safeParse(req.body);

      if (!parsed.success) {
        res.status(400).json({
          message: "Validation failed",
          errors: parsed.error.flatten(),
        });
        return;
      }

      const vehicle = await updateVehicle(id, parsed.data);

      if (!vehicle) {
        res.status(404).json({
          message: "Vehicle not found",
        });
        return;
      }

      // Notify all connected clients after successful update
      emitToAll("vehicles:updated", {
        action: "updated",
        vehicleId: vehicle.id,
      });

      res.status(200).json({
        message: "Vehicle updated successfully",
        data: vehicle,
      });
    } catch (error: any) {
      if (error.code === "P2002") {
        res.status(409).json({
          message: "Vehicle registration number already exists",
        });
        return;
      }

      console.error("Update vehicle error:", error);

      res.status(500).json({
        message: "Failed to update vehicle",
      });
    }
  },

  // Soft-delete vehicle
  remove: async (req: Request, res: Response): Promise<void> => {
    try {
      const id = getVehicleId(req);

      if (!id) {
        res.status(400).json({
          message: "Invalid vehicle ID",
        });
        return;
      }

      const vehicle = await deleteVehicle(id);

      if (!vehicle) {
        res.status(404).json({
          message: "Vehicle not found",
        });
        return;
      }

      // Notify all connected clients after successful deletion
      emitToAll("vehicles:updated", {
        action: "deleted",
        vehicleId: id,
      });

      res.status(200).json({
        message: "Vehicle deleted successfully",
      });
    } catch (error) {
      console.error("Delete vehicle error:", error);

      res.status(500).json({
        message: "Failed to delete vehicle",
      });
    }
  },
};
