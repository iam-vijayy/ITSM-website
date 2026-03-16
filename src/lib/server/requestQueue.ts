/**
 * requestQueue.ts
 *
 * Lightweight in-memory per-user request queue.
 *
 * Ensures each user's AI requests are processed one-at-a-time, in order,
 * preventing concurrent upstream calls from multiplying token usage.
 *
 * NOTE: Process-local. For multi-instance deployments use BullMQ / Redis queue.
 */

/** userId → tail of that user's promise chain */
const queues = new Map<number, Promise<unknown>>();

/**
 * Enqueue `fn` to run after any in-flight request from the same user finishes.
 */
export async function enqueueRequest<T>(
    userId: number,
    fn: () => Promise<T>,
): Promise<T> {
    const prev = queues.get(userId) ?? Promise.resolve();

    // Chain our work after the previous item settles (resolved or rejected)
    const current: Promise<T> = prev.then(() => fn(), () => fn());

    // Store a non-rejecting tail so future items can always chain onto it
    queues.set(userId, current.catch(() => undefined));

    return current;
}
