import { Router } from "express";
import {
  getArticlesController,
  submitArticle,
} from "../controllers/articles.controller.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

// Public route to retrieve all articles
router.get("/", getArticlesController);

// Protected route to submit a new article
router.post("/", authenticateToken, submitArticle);

export default router;
