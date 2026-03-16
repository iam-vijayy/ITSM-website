/**
 * rateLimiter.ts
 *
 * In-memory per-user rate limiter.
 * Enforces MIN_INTERVAL_MS between requests from the same user.
 *
 * NOTE: This is process-local. For multi-instance / serverless deployments
 * replace the Map with a Redis-backed SET NX PX solution.
 */

const MIN_INTERVAL_MS = 2_000; // 2 seconds between requests

/** userId → timestamp of their last accepted request */
const lastRequestTime = new Map<number, number>();

export interface RateLimitResult {
    allowed: boolean;
    retryAfterMs?: number;
}

/**
 * Check whether this user is within the allowed rate.
 */
export function checkRateLimit(userId: number): RateLimitResult {
    const now = Date.now();
    const last = lastRequestTime.get(userId);

    if (last === undefined) return { allowed: true };

    const elapsed = now - last;
    if (elapsed >= MIN_INTERVAL_MS) return { allowed: true };

    return { allowed: false, retryAfterMs: MIN_INTERVAL_MS - elapsed };
}

/**
 * Record that we accepted a request for this user.
 * Call immediately after checkRateLimit returns { allowed: true }.
 */
export function recordRequest(userId: number): void {
    lastRequestTime.set(userId, Date.now());
}
