import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export function authenticateToken(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  // Get authorization header
  const authHeader = req.headers.authorization;

  // Check if authorization header exists
  if (!authHeader) {
    res.status(401).json({
      message: "Authorization header missing",
    });
    return;
  }

  // Extract token
  const [scheme, token, extra] = authHeader.split(" ");

  // Validate authorization format
  if (scheme?.toLowerCase() !== "bearer" || !token || extra !== undefined) {
    res.status(401).json({
      message: "Invalid authorization format",
    });
    return;
  }

  // Retrieve JWT secret
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    console.error("JWT_SECRET is not configured");

    res.status(500).json({
      message: "Internal server error",
    });
    return;
  }

  //Verify JWT
  try {
    const decoded = jwt.verify(token, secret, {
      algorithms: ["HS256"],
    });

    //Validate token payload
    if (
      typeof decoded === "string" ||
      typeof decoded.userId !== "number" ||
      !Number.isSafeInteger(decoded.userId) ||
      decoded.userId <= 0
    ) {
      res.status(401).json({
        message: "Invalid token payload",
      });
      return;
    }

    //Store authenticated user ID
    res.locals.userId = decoded.userId;
  } catch (error) {
    res.status(401).json({
      message: "Invalid or expired token",
    });
  }

  next();
}
