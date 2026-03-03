import express from "express";
import helmet from "helmet";
import cors from "cors";
import compression from "compression";
import pinoHttp from "pino-http";

import { env } from "./config/env";
import { logger } from "./lib/logger";
import { requestIdMiddleware } from "./middlewares/requestId.middleware";
import { rateLimitMiddleware } from "./middlewares/rateLimit.middleware";
import { errorMiddleware } from "./middlewares/error.middleware";
import { notFoundMiddleware } from "./middlewares/notFound.middleware";
import apiRouter from "./routes/index";

const app = express();

// Security / parsing
app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "x-request-id"],
  })
);
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request ID must be first so it's available to everything below
app.use(requestIdMiddleware);

// HTTP logging — attach requestId to every log line
app.use(
  pinoHttp({
    logger,
    customProps: (req) => ({ requestId: req.headers["x-request-id"] }),
    customSuccessMessage: (req, res) =>
      `${req.method} ${req.url} ${res.statusCode}`,
  })
);

// Rate limiting
app.use(rateLimitMiddleware);

// API routes
app.use("/api", apiRouter);

// 404 for anything unmatched
app.use(notFoundMiddleware);

// Centralised error handler — must be last
app.use(errorMiddleware);

export { app };
