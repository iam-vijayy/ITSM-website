import { prisma } from '@/lib/prisma';

/**
 * Returns the most recent Monday at 00:00:00 UTC.
 * If today IS Monday, returns today's midnight.
 */
export function getCurrentWeekMonday(): Date {
    const now = new Date();
    const day = now.getUTCDay(); // 0=Sun … 6=Sat
    const diff = day === 0 ? 6 : day - 1; // days since last Monday
    const monday = new Date(Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate() - diff,
        0, 0, 0, 0,
    ));
    return monday;
}

/**
 * Checks whether the user's weekly token counter needs resetting.
 * If lastWeeklyResetAt is before the current week's Monday, resets
 * weeklyTokensUsed to 0 and updates the timestamp.
 *
 * Returns the (possibly refreshed) user record.
 */
export async function resetWeeklyTokensIfNeeded(userId: number) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new Error('User not found');

    const monday = getCurrentWeekMonday();

    if (user.lastWeeklyResetAt < monday) {
        return prisma.user.update({
            where: { id: userId },
            data: {
                weeklyTokensUsed: 0,
                lastWeeklyResetAt: new Date(),
            },
        });
    }
    return user;
}

/**
 * Returns `true` when the user still has budget left.
 */
export function hasTokenBudget(user: { weeklyTokensUsed: number; weeklyTokenLimit: number }) {
    return user.weeklyTokensUsed < user.weeklyTokenLimit;
}

/**
 * Increment the user's weeklyTokensUsed by `tokensUsed` and return the updated record.
 */
export async function incrementTokenUsage(userId: number, tokensUsed: number) {
    return prisma.user.update({
        where: { id: userId },
        data: {
            weeklyTokensUsed: { increment: tokensUsed },
        },
        select: {
            weeklyTokensUsed: true,
            weeklyTokenLimit: true,
        },
    });
}
