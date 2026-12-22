import bcrypt from "bcrypt";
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
