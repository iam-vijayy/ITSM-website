import { NextRequest, NextResponse } from 'next/server';
import { getValidatedJwtPayload } from '@/lib/server/auth';
import { prisma } from '@/lib/prisma';

export interface ActivityItem {
    id: string;
    title: string;
    description: string;
    status: 'completed' | 'in-progress' | 'urgent';
    createdAt: Date;
}

function truncate(text: string, maxLen = 80): string {
    if (!text) return '';
    return text.length > maxLen ? text.slice(0, maxLen - 1) + '…' : text;
}

export async function GET(req: NextRequest) {
    try {
        const payload = await getValidatedJwtPayload(req);
        if (!payload || payload.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Fetch the latest 5 USER messages — each represents one AI interaction
        const messages = await prisma.chatbotMessage.findMany({
            where: { role: 'USER' },
            orderBy: { createdAt: 'desc' },
            take: 5,
            select: {
                id: true,
                contentText: true,
                createdAt: true,
                userId: true,
            },
        });

        const activities: ActivityItem[] = messages.map((msg) => {
            const rawText = msg.contentText ?? '(Image or empty query)';
            return {
                id: String(msg.id),
                title: 'AI Response Generated',
                description: truncate(rawText, 80),
                // Default to 'completed'; extend with real streaming/error state if available
                status: 'completed' as const,
                createdAt: msg.createdAt,
            };
        });

        return NextResponse.json(activities);
    } catch (error) {
        console.error('[/api/admin/activity] Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
