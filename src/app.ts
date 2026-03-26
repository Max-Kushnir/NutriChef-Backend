import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import { ZodError } from "zod";
import { routes } from "./routes/index.js";
import { isHttpError } from "./utils/httpErrors.js";

function isJsonParseError(error: unknown): error is SyntaxError & { status: number; body: string } {
  return (
    error instanceof SyntaxError &&
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    typeof error.status === "number" &&
    error.status === 400 &&
    "body" in error
  );
}

export function createApp(): express.Express {
  const app = express();
  app.disable("x-powered-by");

  app.use(
    cors({
      origin: true,
      methods: ["GET", "POST", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );
  app.use(express.json({ limit: "512kb" }));

  app.get("/health", (_req, res) => {
    res.status(200).json({ ok: true });
  });

  app.use(routes);

  app.use((req, res) => {
    res.status(404).json({
      error: {
        code: "NOT_FOUND",
        message: `No route ${req.method} ${req.path}`,
      },
    });
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (isJsonParseError(err)) {
      return res.status(400).json({
        error: {
          code: "BAD_JSON",
          message: "Request body must be valid JSON",
        },
      });
    }
    if (err instanceof ZodError) {
      return res.status(400).json({
        error: {
          code: "BAD_REQUEST",
          message: "Validation failed",
          details: err.flatten(),
        },
      });
    }
    if (isHttpError(err)) {
      return res.status(err.status).json({
        error: {
          code: err.code,
          message: err.message,
          ...(err.details !== undefined ? { details: err.details } : {}),
        },
      });
    }
    console.error(err);
    return res.status(500).json({
      error: {
        code: "INTERNAL_ERROR",
        message: "An unexpected error occurred",
      },
    });
  });

  return app;
}
