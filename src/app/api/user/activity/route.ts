import { NextRequest, NextResponse } from 'next/server';
import { getValidatedJwtPayload } from '@/lib/server/auth';
import { prisma } from '@/lib/prisma';

export interface UserActivityItem {
    id: string;
    title: string;
    description: string;
    status: 'completed' | 'in-progress' | 'urgent';
    createdAt: string;
    fullContent: string;
}

function truncate(text: string, maxLen = 80): string {
    if (!text) return '';
    return text.length > maxLen ? text.slice(0, maxLen - 1) + '…' : text;
}

export async function GET(req: NextRequest) {
    try {
        const payload = await getValidatedJwtPayload(req);
        if (!payload) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Fetch last 4 ASSISTANT (AI) messages for this user, paired with the preceding USER message
        const assistantMessages = await prisma.chatbotMessage.findMany({
            where: {
                userId: payload.userId,
                isFromAdmin: true, // AI responses are flagged as isFromAdmin: true
            },
            orderBy: { createdAt: 'desc' },
            take: 4,
            select: {
                id: true,
                contentText: true,
                createdAt: true,
            },
        });

        // For each AI response, try to find the preceding USER message to use as description
        const activities: UserActivityItem[] = await Promise.all(
            assistantMessages.map(async (msg) => {
                // Find the most recent USER message before this AI response
                const userMsg = await prisma.chatbotMessage.findFirst({
                    where: {
                        userId: payload.userId,
                        isFromAdmin: false,
                        createdAt: { lte: msg.createdAt },
                    },
                    orderBy: { createdAt: 'desc' },
                    select: { contentText: true },
                });

                const rawDescription = userMsg?.contentText
                    ? `User asked: ${userMsg.contentText}`
                    : 'AI generated a response.';

                return {
                    id: String(msg.id),
                    title: 'AI Response Generated',
                    description: truncate(rawDescription, 80),
                    status: 'completed' as const,
                    createdAt: msg.createdAt.toISOString(),
                    fullContent: msg.contentText ?? '',
                };
            })
        );

        return NextResponse.json(activities);
    } catch (error) {
        console.error('[/api/user/activity] Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
