
import jwt, { SignOptions } from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not configured");
}

export interface TokenPayload {
  userId: string;
  role: "ADMIN" | "CUSTOMER";
}

export const generateToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: (process.env.JWT_EXPIRES_IN || "1d") as SignOptions["expiresIn"],
    algorithm: "HS256"
  });
};

export const verifyToken = (token: string): TokenPayload => {
  const decoded = jwt.verify(token, JWT_SECRET, {
    algorithms: ["HS256"]
  });

  if (
    typeof decoded === "string" ||
    typeof decoded.userId !== "string" ||
    !["ADMIN", "CUSTOMER"].includes(decoded.role as string)
  ) {
    throw new Error("Invalid token payload");
  }

  return {
    userId: decoded.userId,
    role: decoded.role as TokenPayload["role"]
  };
};
