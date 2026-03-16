import { NextRequest, NextResponse } from 'next/server';
import { getValidatedJwtPayload } from '@/lib/server/auth';
import { prisma } from "@/lib/prisma";

function unauthorized(message = 'Unauthorized') {
    return NextResponse.json({ message }, { status: 401 });
}

export async function GET(req: NextRequest) {
    const payload = await getValidatedJwtPayload(req);
    if (!payload) return unauthorized();

    try {
        // Fetch messages for the authenticated user only
        const messages = await prisma.chatbotMessage.findMany({
            where: {
                userId: payload.userId,
            },
            orderBy: {
                createdAt: 'asc',
            },
            select: {
                id: true,
                messageType: true,
                contentText: true,
                imageUrl: true,
                createdAt: true,
                expiresAt: true,
                isFromAdmin: true,
            },
        });

        return NextResponse.json({
            messages: messages.map((msg) => ({
                id: msg.id,
                messageType: msg.messageType,
                contentText: msg.contentText,
                imageUrl: msg.imageUrl,
                createdAt: msg.createdAt.toISOString(),
                expiresAt: msg.expiresAt?.toISOString() ?? null,
                isFromAdmin: msg.isFromAdmin,
            })),
        });
    } catch (error) {
        console.error('Error fetching chatbot messages:', error);
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}
