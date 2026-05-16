export interface PaginationParams {
  limit?: number;
  cursor?: string;
  order?: "asc" | "desc";
  page?: number;
}

export interface PaginationMeta {
  total: number;
  limit: number;
  page: number;
  hasMore: boolean;
  totalPages: number;
  nextCursor?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}

export interface ApiError {
  code: string;
  message: string;
  statusCode: number;
  details?: unknown;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
  timestamp: string;
}

export interface AuthPayload {
  sub: string;
  type: "jwt" | "api_key";
  permissions: string[];
  iat: number;
  exp: number;
}

export interface HealthCheckResult {
  status: "ok" | "degraded" | "unhealthy";
  version: string;
  timestamp: string;
  services: {
    database: ServiceHealth;
    redis: ServiceHealth;
    indexer: ServiceHealth;
  };
}

export interface ServiceHealth {
  status: "ok" | "degraded" | "unhealthy";
  latencyMs?: number;
  message?: string;
}
