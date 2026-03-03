import type { Request, Response, NextFunction, RequestHandler } from "express";
import { verifyAccessToken } from "../lib/jwt";
import { respond } from "../utils/response";

export function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    respond.fail(res, 401, "Missing or malformed Authorization header", "UNAUTHORIZED");
    return;
  }

  const token = authHeader.slice(7);
  try {
    const payload = verifyAccessToken(token);
    req.user = payload;
    next();
  } catch {
    respond.fail(res, 401, "Invalid or expired access token", "UNAUTHORIZED");
  }
}

export function requireRole(role: string): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      respond.fail(res, 401, "Not authenticated", "UNAUTHORIZED");
      return;
    }
    if (req.user.role !== role) {
      respond.fail(res, 403, "Insufficient permissions", "FORBIDDEN");
      return;
    }
    next();
  };
}
