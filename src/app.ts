import express from "express";
import authRoutes from "./routes/auth.routes.js";
import articlesRoutes from "./routes/articles.routes.js";
import {
  notFoundHandler,
  errorHandler,
} from "./middleware/error.middleware.js";

const app = express();

app.use(express.json());

// Routes
app.use("/auth", authRoutes);
app.use("/articles", articlesRoutes);

// Welcome endpoint
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to the Articles API",
  });
});

//Handle unknown endpoints
app.use(notFoundHandler);

//Handle errors
app.use(errorHandler);

export default app;
