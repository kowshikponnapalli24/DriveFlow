
import "dotenv/config";
import app from "./app.js";
import { createServer } from "node:http";
import { initializeSocket } from "./config/socket.js";
import {
  connectRedis,
  closeRedis
} from "./config/redis.js";

const PORT = process.env.PORT || 5000;

const httpServer = createServer(app);

initializeSocket(httpServer);

const startServer = async () => {
  await connectRedis();

  httpServer.listen(PORT, () => {
    console.log(`DriveFlow API running on port ${PORT}`);
  });
};

const shutdown = async () => {
  console.log("Shutting down DriveFlow...");

  httpServer.close(async () => {
    await closeRedis();
    process.exit(0);
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

void startServer();
