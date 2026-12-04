import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import apiRoutes from "./routes/index.js";

const app = express();

app.use(helmet());
app.use(cors({
  origin: "http://localhost:5173"
}));
app.use(express.json());
app.use(morgan("dev"));

app.use("/api/v1", apiRoutes);

export default app;