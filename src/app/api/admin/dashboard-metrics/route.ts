import { NextRequest, NextResponse } from 'next/server';
import { getValidatedJwtPayload } from '@/lib/server/auth';
import { getAdminMetrics } from '@/server/services/metricsService';

export async function GET(req: NextRequest) {
    try {
        const payload = await getValidatedJwtPayload(req);
        if (!payload || payload.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const metrics = await getAdminMetrics();
        return NextResponse.json(metrics);
    } catch (error) {
        console.error('Failed to get admin metrics:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
