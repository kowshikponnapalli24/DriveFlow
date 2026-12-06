
import "dotenv/config";
import app from "./app.js";
import { createServer } from "node:http";
import { initializeSocket } from "./config/socket.js";
import {
  connectRedis,
  closeRedis
} from "./config/redis.js";

const PORT = Number(process.env.PORT) || 5000;

const httpServer = createServer(app);

initializeSocket(httpServer);

const shutdown = async () => {
  console.log("Shutting down DriveFlow...");

  httpServer.close(async () => {
    try {
      await closeRedis();
      console.log("Redis connection closed");
    } catch (error) {
      console.error("Redis shutdown error:", error);
    }

    process.exit(0);
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

// Start HTTP server before connecting to Redis.
httpServer.listen(PORT, "0.0.0.0", () => {
  console.log(`DriveFlow API running on port ${PORT}`);

  // Redis connects independently; it does not block HTTP startup.
  void connectRedis();
});
