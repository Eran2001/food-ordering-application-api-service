import type { Request, Response, NextFunction, RequestHandler } from "express";
import type { ZodSchema } from "zod";
import { respond } from "../utils/response";

interface ValidateTargets {
  body?: ZodSchema;
  params?: ZodSchema;
  query?: ZodSchema;
}

export function validate(schemas: ValidateTargets): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    if (schemas.body) {
      const result = schemas.body.safeParse(req.body);
      if (!result.success) {
        respond.fail(res, 400, result.error.errors[0]?.message ?? "Invalid request body", "VALIDATION_ERROR");
        return;
      }
      req.body = result.data;
    }

    if (schemas.params) {
      const result = schemas.params.safeParse(req.params);
      if (!result.success) {
        respond.fail(res, 400, result.error.errors[0]?.message ?? "Invalid path params", "VALIDATION_ERROR");
        return;
      }
      // params is read-only on req so we merge via Object.assign
      Object.assign(req.params, result.data);
    }

    if (schemas.query) {
      const result = schemas.query.safeParse(req.query);
      if (!result.success) {
        respond.fail(res, 400, result.error.errors[0]?.message ?? "Invalid query params", "VALIDATION_ERROR");
        return;
      }
      // query object is mutable
      Object.assign(req.query, result.data);
    }

    next();
  };
}
