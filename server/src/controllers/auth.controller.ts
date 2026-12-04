
import { Request, Response } from "express";
import { z } from "zod";
import {
  registerUser,
  loginUser
} from "../services/auth.service.js";

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().transform(v => v.toLowerCase()),
  password: z.string().min(8).max(72),
  phone: z.string().trim().optional()
});

const loginSchema = z.object({
  email: z.string().trim().email().transform(v => v.toLowerCase()),
  password: z.string().min(1)
});

export const register = async (req: Request, res: Response) => {
  try {
    const validation = registerSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid registration details",
        errors: validation.error.flatten()
      });
    }

    const result = await registerUser(validation.data);

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      data: result
    });
  } catch (error) {
    const message = error instanceof Error
      ? error.message
      : "Registration failed";

    const status = message === "Email already registered" ? 409 : 500;

    return res.status(status).json({
      success: false,
      message: status === 500 ? "Registration failed" : message
    });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid login details",
        errors: validation.error.flatten()
      });
    }

    const result = await loginUser(validation.data);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: result
    });
  } catch (error) {
    const message = error instanceof Error
      ? error.message
      : "Login failed";

    const status = message === "Invalid email or password" ? 401 : 500;

    return res.status(status).json({
      success: false,
      message: status === 500 ? "Login failed" : message
    });
  }
};
