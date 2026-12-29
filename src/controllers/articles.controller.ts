import type { Request, Response } from "express";
import { getArticles, createArticle } from "../services/articles.service.js";

// Retrieve all articles
export async function getArticlesController(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const articles = await getArticles();

    res.status(200).json(articles);
  } catch (error) {
    console.error("Failed to retrieve articles:", error);

    res.status(500).json({
      message: "Internal server error",
    });
  }
}

// Submit a new article
export async function submitArticle(
  req: Request,
  res: Response,
): Promise<void> {
  try {
    const { title, body, category } = req.body ?? {};
    const userId = res.locals.userId;

    // Verify authenticated user
    if (
      typeof userId !== "number" ||
      !Number.isSafeInteger(userId) ||
      userId <= 0
    ) {
      res.status(401).json({
        message: "Unauthorized",
      });
      return;
    }

    // Validate required fields
    if (
      typeof title !== "string" ||
      typeof body !== "string" ||
      typeof category !== "string"
    ) {
      res.status(400).json({
        message: "Missing required fields",
      });
      return;
    }

    // Remove unnecessary whitespace
    const trimmedTitle = title.trim();
    const trimmedBody = body.trim();
    const trimmedCategory = category.trim();

    // Validate non-empty fields
    if (!trimmedTitle || !trimmedBody || !trimmedCategory) {
      res.status(400).json({
        message: "Fields cannot be empty",
      });
      return;
    }

    // Validate field lengths
    if (
      trimmedTitle.length > 255 ||
      trimmedCategory.length > 100 ||
      Buffer.byteLength(trimmedBody, "utf8") > 65535
    ) {
      res.status(400).json({
        message: "Article fields exceed the maximum allowed length",
      });
      return;
    }

    // Create the article
    const articleId = await createArticle(
      trimmedTitle,
      trimmedBody,
      trimmedCategory,
      userId,
    );

    // Return successful response
    res.status(201).json({
      message: "Article created successfully",
      article: {
        id: articleId,
        title: trimmedTitle,
        body: trimmedBody,
        category: trimmedCategory,
        submitted_by: userId,
      },
    });
  } catch (error) {
    console.error("Failed to create article:", error);

    res.status(500).json({
      message: "Internal server error",
    });
  }
}
