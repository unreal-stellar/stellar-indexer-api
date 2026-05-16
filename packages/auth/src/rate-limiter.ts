export interface RateLimitEntry {
  count: number;
  windowStart: number;
}

export interface RateLimitConfig {
  windowMs: number;
  max: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
  retryAfterMs: number;
}

/**
 * In-memory sliding-window rate limiter.
 * For production, delegate to Redis via @fastify/rate-limit.
 */
export class InMemoryRateLimiter {
  private readonly store = new Map<string, RateLimitEntry>();
  private cleanupInterval: ReturnType<typeof setInterval> | null = null;

  constructor(private readonly config: RateLimitConfig) {
    // Periodic cleanup of stale entries
    this.cleanupInterval = setInterval(
      () => this.cleanup(),
      config.windowMs * 2,
    );
  }

  check(key: string): RateLimitResult {
    const now = Date.now();
    const entry = this.store.get(key);

    if (!entry || now - entry.windowStart >= this.config.windowMs) {
      this.store.set(key, { count: 1, windowStart: now });
      return {
        allowed: true,
        remaining: this.config.max - 1,
        resetAt: now + this.config.windowMs,
        retryAfterMs: 0,
      };
    }

    if (entry.count >= this.config.max) {
      const resetAt = entry.windowStart + this.config.windowMs;
      return {
        allowed: false,
        remaining: 0,
        resetAt,
        retryAfterMs: resetAt - now,
      };
    }

    entry.count++;
    const resetAt = entry.windowStart + this.config.windowMs;
    return {
      allowed: true,
      remaining: this.config.max - entry.count,
      resetAt,
      retryAfterMs: 0,
    };
  }

  reset(key: string): void {
    this.store.delete(key);
  }

  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
    this.store.clear();
  }

  private cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.store) {
      if (now - entry.windowStart >= this.config.windowMs) {
        this.store.delete(key);
      }
    }
  }
}
