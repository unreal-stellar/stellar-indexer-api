import type { PaginationMeta } from "@stellar-indexer/shared";
import { PAGINATION_DEFAULTS } from "@stellar-indexer/shared";

export function parsePaginationQuery(query: {
  limit?: string | number;
  page?: string | number;
  cursor?: string;
  order?: string;
}): { limit: number; page: number; cursor?: string; order: "asc" | "desc" } {
  const limit = Math.min(
    Math.max(
      1,
      parseInt(String(query.limit ?? PAGINATION_DEFAULTS.LIMIT), 10) ||
        PAGINATION_DEFAULTS.LIMIT,
    ),
    PAGINATION_DEFAULTS.MAX_LIMIT,
  );
  const page = Math.max(1, parseInt(String(query.page ?? 1), 10) || 1);
  const order = query.order === "asc" ? "asc" : "desc";

  return {
    limit,
    page,
    cursor: query.cursor as string | undefined,
    order,
  };
}

export function buildPaginationMeta(
  total: number,
  page: number,
  limit: number,
  nextCursor?: string,
): PaginationMeta {
  return {
    total,
    limit,
    page,
    hasMore: page * limit < total,
    totalPages: Math.ceil(total / limit),
    nextCursor,
  };
}

export function successResponse<T>(data: T) {
  return {
    success: true,
    data,
    timestamp: new Date().toISOString(),
  };
}

export function paginatedResponse<T>(data: T[], pagination: PaginationMeta) {
  return {
    success: true,
    data,
    pagination,
    timestamp: new Date().toISOString(),
  };
}
