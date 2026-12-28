import type { Request, Response } from "express";
import {
  findUserByEmail,
  registerUser,
  comparePassword,
  generateToken,
} from "../services/auth.service.js";

// Register a new user
export async function register(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body ?? {};

    // Validate required fields
    if (typeof email !== "string" || typeof password !== "string") {
      res.status(400).json({
        message: "Email and password are required",
      });
      return;
    }

    // Normalise email
    const normalizedEmail = email.trim().toLowerCase();

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail) || normalizedEmail.length > 255) {
      res.status(400).json({
        message: "Please provide a valid email address",
      });
      return;
    }

    // Validate password
    if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
      res.status(400).json({
        message:
          "Password must be at least 8 characters and no more than 72 bytes",
      });
      return;
    }

    // Check if the email is already registered
    const existingUser = await findUserByEmail(normalizedEmail);

    if (existingUser) {
      res.status(409).json({
        message: "Email is already registered",
      });
      return;
    }

    // Register new user
    const userId = await registerUser(normalizedEmail, password);

    // Return successful response
    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: userId,
        email: normalizedEmail,
      },
    });
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "ER_DUP_ENTRY"
    ) {
      res.status(409).json({
        message: "Email is already registered",
      });
      return;
    }

    console.error("Registration failed:", error);

    res.status(500).json({
      message: "Internal server error",
    });
  }
}

// Login an existing user
export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body ?? {};

    // Validate required fields
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      res.status(400).json({
        message: "Valid email and password are required",
      });
      return;
    }

    // Normalise email
    const normalizedEmail = email.trim().toLowerCase();

    // Find user in database
    const user = await findUserByEmail(normalizedEmail);

    if (!user) {
      res.status(401).json({
        message: "Invalid email or password",
      });
      return;
    }

    // Compare passwords
    const isPasswordValid = await comparePassword(password, user.password_hash);

    if (!isPasswordValid) {
      res.status(401).json({
        message: "Invalid email or password",
      });
      return;
    }

    // Generate JWT
    const token = generateToken(user.id);

    // Return successful response
    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login failed:", error);

    res.status(500).json({
      message: "Internal server error",
    });
  }
}
