import { NextRequest, NextResponse } from 'next/server';
import { getValidatedJwtPayload } from '@/lib/server/auth';
import { prisma } from "@/lib/prisma";

function unauthorized(message = 'Unauthorized') {
    return NextResponse.json({ message }, { status: 401 });
}

function forbidden(message = 'Forbidden') {
    return NextResponse.json({ message }, { status: 403 });
}

function badRequest(message = 'Bad request') {
    return NextResponse.json({ message }, { status: 400 });
}

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ userId: string }> }
) {
    const payload = await getValidatedJwtPayload(req);
    if (!payload) return unauthorized();

    // Only admins can access other users' messages
    if (payload.role !== 'ADMIN') return forbidden();

    try {
        const { userId: userIdStr } = await params;
        const userId = parseInt(userIdStr, 10);

        if (isNaN(userId)) {
            return badRequest('Invalid user ID');
        }

        // Verify user exists
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { id: true, fullName: true, email: true },
        });

        if (!user) {
            return NextResponse.json({ message: 'User not found' }, { status: 404 });
        }

        // Fetch ALL messages from the last 30 rolling days
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

        const messages = await prisma.chatbotMessage.findMany({
            where: {
                userId: userId,
                createdAt: {
                    gte: thirtyDaysAgo,
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
            select: {
                id: true,
                role: true,
                messageType: true,
                contentText: true,
                createdAt: true,
                isFromAdmin: true,
            },
        });

        return NextResponse.json({
            user: {
                id: user.id,
                name: user.fullName,
                email: user.email,
            },
            messages: messages.map((msg) => ({
                id: msg.id,
                role: msg.role,
                messageType: msg.messageType,
                contentText: msg.contentText,
                createdAt: msg.createdAt.toISOString(),
                isFromAdmin: msg.isFromAdmin,
            })),
        });
    } catch (error) {
        console.error('Error fetching chatbot messages for user:', error);
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}
