import express from "express";
import authRoutes from "./routes/auth.routes.js";
import articlesRoutes from "./routes/articles.routes.js";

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

export default app;
