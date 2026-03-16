import { NextRequest, NextResponse } from 'next/server';
import { getValidatedJwtPayload } from '@/lib/server/auth';
import { prisma } from "@/lib/prisma";
import { unlink } from 'fs/promises';
import path from 'path';

function unauthorized(message = 'Unauthorized') {
    return NextResponse.json({ message }, { status: 401 });
}

function forbidden(message = 'Forbidden') {
    return NextResponse.json({ message }, { status: 403 });
}

function badRequest(message = 'Bad request') {
    return NextResponse.json({ message }, { status: 400 });
}

export async function DELETE(req: NextRequest) {
    const payload = await getValidatedJwtPayload(req);
    if (!payload) return unauthorized();

    // Check if user is admin
    if (payload.role !== 'ADMIN') {
        return forbidden();
    }

    try {
        const { id } = await req.json();

        if (!id) {
            return badRequest('Message ID is required');
        }

        // Find the message
        const message = await prisma.chatbotMessage.findUnique({
            where: { id: Number(id) },
        });

        if (!message) {
            return NextResponse.json({ message: 'Message not found' }, { status: 404 });
        }

        // Delete image file if exists
        if (message.messageType === 'image' && message.imageUrl) {
            try {
                const imagePath = path.join(process.cwd(), 'public', message.imageUrl);
                await unlink(imagePath);
            } catch (fileError) {
                console.warn('Failed to delete image file (admin):', fileError);
                // Continue with DB deletion
            }
        }

        // Delete message from database
        await prisma.chatbotMessage.delete({
            where: { id: Number(id) },
        });

        return NextResponse.json({ success: true, message: 'Message deleted successfully by admin' });

    } catch (error) {
        console.error('Error deleting chatbot message (admin):', error);
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}
