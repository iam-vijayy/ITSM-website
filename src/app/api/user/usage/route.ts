import { NextRequest, NextResponse } from 'next/server';
import { getValidatedJwtPayload } from '@/lib/server/auth';
import { resetWeeklyTokensIfNeeded } from '@/lib/server/weeklyTokens';

/**
 * GET /api/user/usage
 * Returns the current user's weekly AI token usage and limit.
 * Also performs a lazy reset if a new week has started.
 */
export async function GET(req: NextRequest) {
    const payload = await getValidatedJwtPayload(req);
    if (!payload) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const user = await resetWeeklyTokensIfNeeded(payload.userId);

        return NextResponse.json({
            weeklyTokensUsed: user.weeklyTokensUsed,
            weeklyTokenLimit: user.weeklyTokenLimit,
        });
    } catch (error) {
        console.error('Error fetching usage:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
