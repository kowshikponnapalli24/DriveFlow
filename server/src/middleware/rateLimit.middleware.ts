import rateLimit from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
import { redisClient } from "../config/redis.js";

const createRedisStore = () =>
  redisClient.isReady
    ? new RedisStore({
        sendCommand: (...args: string[]) =>
          redisClient.sendCommand(args),
      })
    : undefined;

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Too many authentication attempts. Please try again later.",
  },
  store: createRedisStore(),
});