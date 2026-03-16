import { NextRequest, NextResponse } from 'next/server';
import { getValidatedJwtPayload } from '@/lib/server/auth';
import { getUserMetrics } from '@/server/services/metricsService';

export async function GET(req: NextRequest) {
    try {
        const payload = await getValidatedJwtPayload(req);
        if (!payload) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const metrics = await getUserMetrics(payload.userId);
        return NextResponse.json({ metrics });
    } catch (error) {
        console.error('Failed to get user metrics:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
