import pool from "../config/database.js";
import type { ResultSetHeader, RowDataPacket } from "mysql2";

//Retrieve all articles
export async function getArticles() {
  const [rows] = await pool.execute<RowDataPacket[]>(
    `SELECT id, title, body, category, submitted_by, created_at 
        FROM articles
        ORDER BY created_at DESC`,
  );

  return rows;
}

//Create a new article
export async function createArticle(
  title: string,
  body: string,
  category: string,
  userId: number,
): Promise<number> {
  const [result] = await pool.execute<ResultSetHeader>(
    `INSERT INTO articles (title, body, category, submitted_by) 
            VALUES (?, ?, ?, ?)`,
    [title, body, category, userId],
  );
  return result.insertId;
}
