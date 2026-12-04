import "dotenv/config";
import app from "./app.js";
import { createServer } from "node:http";
import { initializeSocket } from "./config/socket.js";

const PORT = process.env.PORT || 5000;

const httpServer = createServer(app);

initializeSocket(httpServer);

httpServer.listen(PORT, () => {
  console.log(`DriveFlow API running on port ${PORT}`);
});