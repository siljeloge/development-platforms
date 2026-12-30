import type { Request, Response, NextFunction } from "express";

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    message: "Endpoint not found",
  });
}

export function errorHandler(
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (res.headersSent) {
    next(error);
    return;
  }

  //Handle malformed JSON in request body
  if (
    error instanceof SyntaxError &&
    "type" in error &&
    error.type === "entity.parse.failed"
  ) {
    res.status(400).json({
      message: "Invalid JSON in request body",
    });
    return;
  }

  //Handle oversized request bodies
  if (
    error instanceof Error &&
    "type" in error &&
    error.type === "entity.too.large"
  ) {
    res.status(413).json({
      message: "Request body is too large",
    });
    return;
  }

  //Handle unexpected errors
  console.error("Unexpected server error");

  res.status(500).json({
    message: "Internal server error",
  });
}
