/**
 * tokenManager.ts
 *
 * Logging wrapper around weeklyTokens.ts.
 * Adds structured console output so every token event is observable.
 */

export {
    resetWeeklyTokensIfNeeded,
    hasTokenBudget,
    getCurrentWeekMonday,
} from './weeklyTokens';

import { incrementTokenUsage } from './weeklyTokens';

/**
 * Increment a user's weekly token counter and emit a structured log line.
 */
export async function trackTokenUsage(
    userId: number,
    tokens: number,
    requestId?: string,
): Promise<{ weeklyTokensUsed: number; weeklyTokenLimit: number }> {
    const updated = await incrementTokenUsage(userId, tokens);
    const pct = ((updated.weeklyTokensUsed / updated.weeklyTokenLimit) * 100).toFixed(1);

    console.log(
        `[tokenManager] userId=${userId}` +
        (requestId ? ` req=${requestId}` : '') +
        ` | +${tokens} tokens` +
        ` | used=${updated.weeklyTokensUsed}/${updated.weeklyTokenLimit} (${pct}%)`,
    );

    if (updated.weeklyTokensUsed >= updated.weeklyTokenLimit) {
        console.warn(`[tokenManager] userId=${userId} reached weekly token limit.`);
    }

    return updated;
}
