import { NextRequest, NextResponse } from 'next/server';
import { getValidatedJwtPayload } from '@/lib/server/auth';
import { prisma } from "@/lib/prisma";
import { writeFile, mkdir } from 'fs/promises';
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

export async function POST(req: NextRequest) {
    const payload = await getValidatedJwtPayload(req);
    if (!payload) return unauthorized();

    if (payload.role !== 'ADMIN') return forbidden();

    try {
        const formData = await req.formData();
        const userIdStr = formData.get('userId');
        const messageType = formData.get('messageType');

        if (!userIdStr || typeof userIdStr !== 'string') {
            return badRequest('User ID is required');
        }

        const userId = parseInt(userIdStr, 10);
        if (isNaN(userId)) {
            return badRequest('Invalid user ID');
        }

        // Verify User exists
        const user = await prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            return NextResponse.json({ message: 'User not found' }, { status: 404 });
        }

        let contentText: string | null = null;
        let imageUrl: string | null = null;

        if (messageType === 'text') {
            contentText = formData.get('contentText') as string;
            if (!contentText?.trim()) {
                return badRequest('Message text is required');
            }
        } else if (messageType === 'image') {
            const imageFile = formData.get('image') as File;
            if (!imageFile) {
                return badRequest('Image file is required');
            }

            // Save image locally (similar to user upload)
            const buffer = Buffer.from(await imageFile.arrayBuffer());
            const filename = `admin_${Date.now()}_${imageFile.name.replace(/\s+/g, '_')}`;
            const uploadDir = path.join(process.cwd(), 'public', 'uploads');

            try {
                await mkdir(uploadDir, { recursive: true });
                await writeFile(path.join(uploadDir, filename), buffer);
                imageUrl = `/uploads/${filename}`;
            } catch (error) {
                console.error('Error saving image:', error);
                return NextResponse.json({ message: 'Failed to save image' }, { status: 500 });
            }
        } else {
            return badRequest('Invalid message type');
        }

        // Create message
        const message = await prisma.chatbotMessage.create({
            data: {
                userId: userId,
                messageType: messageType as string,
                contentText,
                imageUrl,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
                isFromAdmin: true,
            },
        });

        return NextResponse.json({
            success: true,
            message: 'Message sent',
            data: {
                id: message.id,
                messageType: message.messageType,
                contentText: message.contentText,
                imageUrl: message.imageUrl,
                createdAt: message.createdAt.toISOString(),
                expiresAt: message.expiresAt?.toISOString() ?? null,
                isFromAdmin: message.isFromAdmin,
            }
        });

    } catch (error) {
        console.error('Error sending admin message:', error);
        return NextResponse.json(
            { message: 'Internal server error', details: String(error) },
            { status: 500 }
        );
    }
}
