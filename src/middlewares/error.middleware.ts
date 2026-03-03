import type { Request, Response, NextFunction } from "express";
import { logger } from "../lib/logger";

export class AppError extends Error {
  constructor(
    public readonly httpStatus: number,
    message: string,
    public readonly code: string = "ERROR"
  ) {
    super(message);
    this.name = "AppError";
  }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorMiddleware(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  const requestId = res.getHeader("x-request-id") ?? "";

  if (err instanceof AppError) {
    logger.warn({ requestId, err }, "Application error");
    res.status(err.httpStatus).json({
      error: { code: err.code, message: err.message, requestId },
    });
    return;
  }

  logger.error({ requestId, err }, "Unhandled error");
  res.status(500).json({
    error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred", requestId },
  });
}
