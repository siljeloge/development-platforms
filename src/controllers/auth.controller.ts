import type { Request, Response } from "express";
import { findUserByEmail, registerUser } from "../services/auth.service.js";

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body ?? {};

    //Validate required fields
    if (typeof email !== "string" || typeof password !== "string") {
      res.status(400).json({
        message: "Email and password are required",
      });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    //Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail) || normalizedEmail.length > 255) {
      res.status(400).json({
        message: "Please provide a valid email address",
      });
      return;
    }

    //Validate password
    if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
      res.status(400).json({
        message:
          "Password must be at least 8 characters and no more than 72 bytes",
      });
      return;
    }

    //Check if the email is already registered
    const existingUser = await findUserByEmail(normalizedEmail);

    if (existingUser) {
      res.status(409).json({
        message: "Email is already registered",
      });
      return;
    }

    //Register new user
    const userId = await registerUser(normalizedEmail, password);

    //Return successful response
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
