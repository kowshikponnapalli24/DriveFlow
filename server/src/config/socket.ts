
import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import { verifyToken } from "../utils/jwt.js";

let io: Server | null = null;

const allowedOrigins = (
  process.env.CLIENT_URL || "http://localhost:5173"
)
  .split(",")
  .map((origin) => origin.trim());

export const initializeSocket = (httpServer: HttpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      methods: ["GET", "POST", "PATCH", "DELETE"],
    },
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token || typeof token !== "string") {
        return next(new Error("Authentication required"));
      }

      const user = verifyToken(token);

      socket.data.user = user;
      next();
    } catch {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    const user = socket.data.user as {
      userId: string;
      role: "ADMIN" | "CUSTOMER";
    };

    socket.join(`user:${user.userId}`);

    if (user.role === "ADMIN") {
      socket.join("admins");
    }

    console.log(
      `Socket connected: ${user.userId} (${user.role})`
    );

    socket.on("disconnect", () => {
      console.log(`Socket disconnected: ${user.userId}`);
    });
  });

  console.log("Socket.IO initialized");

  return io;
};

export const getIO = (): Server => {
  if (!io) {
    throw new Error("Socket.IO has not been initialized");
  }

  return io;
};

export const emitToAdmins = (event: string, data: unknown) => {
  if (io) {
    io.to("admins").emit(event, data);
  }
};

export const emitToUser = (
  userId: string,
  event: string,
  data: unknown
) => {
  if (io) {
    io.to(`user:${userId}`).emit(event, data);
  }
};

export const emitToAll = (event: string, data: unknown) => {
  if (io) {
    io.emit(event, data);
  }
};
