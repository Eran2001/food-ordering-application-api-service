import { DEFAULT_PAGE_LIMIT } from "../config/constants";

export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
}

export function parsePagination(query: {
  page?: unknown;
  limit?: unknown;
}): PaginationParams {
  const page = Math.max(1, parseInt(String(query.page ?? "1"), 10) || 1);
  const limit = Math.min(
    100,
    Math.max(1, parseInt(String(query.limit ?? DEFAULT_PAGE_LIMIT), 10) || DEFAULT_PAGE_LIMIT)
  );
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}
