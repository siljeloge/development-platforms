import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../config/database.js";
import type { ResultSetHeader, RowDataPacket } from "mysql2";

export async function findUserByEmail(email: string) {
  const [rows] = await pool.execute<RowDataPacket[]>(
    "SELECT id, email, password_hash FROM users WHERE email = ?",
    [email],
  );
  return rows[0] ?? null;
}

export async function registerUser(
  email: string,
  password: string,
): Promise<number> {
  const passwordHash = await bcrypt.hash(password, 12);

  const [result] = await pool.execute<ResultSetHeader>(
    "INSERT INTO users (email, password_hash) VALUES (?, ?)",
    [email, passwordHash],
  );

  return result.insertId;
}

export async function comparePassword(
  password: string,
  passwordHash: string,
): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}

export function generateToken(userId: number): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }
  return jwt.sign({ userId }, secret, { expiresIn: "1h", algorithm: "HS256" });
}
