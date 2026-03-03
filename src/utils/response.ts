import type { Response } from "express";
import { randomUUID } from "crypto";
import { logger } from "../lib/logger";

export type OkCode = "OK";
export type ErrCode = "ERROR" | string;

type BaseOk<T> = {
  code: OkCode;
  message: string;
  data: T;
  requestId: string;
  resourceId: string;
};

type PagedData<T> = {
  total: number; // total pages
  result: T[];
};

function getRequestId(res: Response): string {
  const id = res.getHeader("x-request-id");
  if (!id) {
    // requestId middleware should always set this; warn if missing
    logger.warn("x-request-id header missing on response — check requestId middleware");
    return "";
  }
  return typeof id === "string" ? id : String(id);
}

export const respond = {
  ok<T>(res: Response, data: T, message = "OK", resourceId?: string) {
    const body: BaseOk<T> = {
      code: "OK",
      message,
      data,
      requestId: getRequestId(res),
      resourceId: resourceId ?? randomUUID(),
    };
    return res.status(200).json(body);
  },

  created<T>(res: Response, data: T, message = "Created", resourceId?: string) {
    const body: BaseOk<T> = {
      code: "OK",
      message,
      data,
      requestId: getRequestId(res),
      resourceId: resourceId ?? randomUUID(),
    };
    return res.status(201).json(body);
  },

  // total = total PAGES (not total items). No `page` in response.
  paged<T>(
    res: Response,
    result: T[],
    totalItems: number,
    limit: number,
    message = "OK",
    resourceId?: string
  ) {
    const safeLimit = Math.max(1, limit);
    // If no items exist, 0 pages is correct — not 1.
    const totalPages = totalItems === 0 ? 0 : Math.max(1, Math.ceil(totalItems / safeLimit));
    const body: BaseOk<PagedData<T>> = {
      code: "OK",
      message,
      data: { total: totalPages, result },
      requestId: getRequestId(res),
      resourceId: resourceId ?? randomUUID(),
    };
    return res.status(200).json(body);
  },

  // Error uses a distinct envelope — not the same shape as success.
  fail(res: Response, httpStatus: number, message: string, code: ErrCode = "ERROR") {
    return res.status(httpStatus).json({
      error: {
        code,
        message,
        requestId: getRequestId(res),
      },
    });
  },
};
