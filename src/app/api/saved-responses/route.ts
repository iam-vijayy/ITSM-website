import { NextRequest, NextResponse } from 'next/server';
import { getValidatedJwtPayload } from '@/lib/server/auth';
import { prisma } from '@/lib/prisma';

function unauthorized(message = 'Unauthorized') {
    return NextResponse.json({ message }, { status: 401 });
}

// GET: Fetch all saved responses for the authenticated user
export async function GET(req: NextRequest) {
    const payload = await getValidatedJwtPayload(req);
    if (!payload) return unauthorized();

    try {
        const savedResponses = await prisma.savedResponse.findMany({
            where: {
                userId: payload.userId,
            },
            orderBy: {
                createdAt: 'desc',
            },
            select: {
                id: true,
                content: true,
                preview: true,
                relatedPrompt: true,
                messageId: true,
                createdAt: true,
            },
        });

        return NextResponse.json({
            savedResponses: savedResponses.map((sr) => ({
                id: sr.id,
                content: sr.content,
                preview: sr.preview,
                relatedPrompt: sr.relatedPrompt,
                messageId: sr.messageId,
                createdAt: sr.createdAt.toISOString(),
            })),
        });
    } catch (error) {
        console.error('Error fetching saved responses:', error);
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}

// POST: Save a new response
export async function POST(req: NextRequest) {
    const payload = await getValidatedJwtPayload(req);
    if (!payload) return unauthorized();

    try {
        const body = await req.json();
        const { content, messageId, relatedPrompt } = body;

        if (!content || typeof content !== 'string' || content.trim().length === 0) {
            return NextResponse.json(
                { message: 'Content is required' },
                { status: 400 }
            );
        }

        if (!messageId || typeof messageId !== 'number') {
            return NextResponse.json(
                { message: 'messageId is required' },
                { status: 400 }
            );
        }

        // Verify the message exists and belongs to the user
        const originalMessage = await prisma.chatbotMessage.findFirst({
            where: {
                id: messageId,
                userId: payload.userId,
                isFromAdmin: true, // Only AI messages can be saved
            },
        });

        if (!originalMessage) {
            return NextResponse.json(
                { message: 'Message not found or cannot be saved' },
                { status: 404 }
            );
        }

        // Check if already saved
        const existing = await prisma.savedResponse.findFirst({
            where: {
                userId: payload.userId,
                messageId: messageId,
            },
        });

        if (existing) {
            return NextResponse.json(
                { message: 'This message is already saved' },
                { status: 409 }
            );
        }

        // Generate preview (first 120 characters)
        const preview = content.trim().substring(0, 120) + (content.length > 120 ? '...' : '');

        const savedResponse = await prisma.savedResponse.create({
            data: {
                userId: payload.userId,
                content: content.trim(),
                preview,
                relatedPrompt: relatedPrompt?.trim() || null,
                messageId,
            },
            select: {
                id: true,
                content: true,
                preview: true,
                relatedPrompt: true,
                messageId: true,
                createdAt: true,
            },
        });

        return NextResponse.json({
            savedResponse: {
                id: savedResponse.id,
                content: savedResponse.content,
                preview: savedResponse.preview,
                relatedPrompt: savedResponse.relatedPrompt,
                messageId: savedResponse.messageId,
                createdAt: savedResponse.createdAt.toISOString(),
            },
        });
    } catch (error) {
        console.error('Error saving response:', error);
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}
