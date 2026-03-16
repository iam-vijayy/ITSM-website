import { NextRequest, NextResponse } from 'next/server';
import { getValidatedJwtPayload } from '@/lib/server/auth';
import { prisma } from "@/lib/prisma";
import { writeFile, unlink } from 'fs/promises';
import path from 'path';

// Initialize cleanup on first import
import '@/server-init';

function unauthorized(message = 'Unauthorized') {
    return NextResponse.json({ message }, { status: 401 });
}

function badRequest(message = 'Bad request') {
    return NextResponse.json({ message }, { status: 400 });
}

export async function POST(req: NextRequest) {
    const payload = await getValidatedJwtPayload(req);
    if (!payload) return unauthorized();

    try {
        const formData = await req.formData();
        const messageType = formData.get('messageType') as string;
        const contentText = formData.get('contentText') as string;
        const imageFile = formData.get('image') as File | null;

        // Validate message type
        if (!messageType || !['text', 'image'].includes(messageType)) {
            return badRequest('Invalid message type');
        }

        // Calculate expiration date (7 days from now)
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

        let imageUrl: string | null = null;

        // Handle image upload
        if (messageType === 'image' && imageFile) {
            // Validate file is an image
            if (!imageFile.type.startsWith('image/')) {
                return badRequest('File must be an image');
            }

            // Validate file size (5MB max)
            if (imageFile.size > 5 * 1024 * 1024) {
                return badRequest('Image size must be less than 5MB');
            }

            // Validate file extension
            const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
            const ext = path.extname(imageFile.name).toLowerCase();
            if (!allowedExtensions.includes(ext)) {
                return badRequest('Invalid file type. Only JPG, PNG, GIF, and WebP images are allowed.');
            }

            // Read file bytes for magic number validation
            const bytes = await imageFile.arrayBuffer();
            const buffer = Buffer.from(bytes);

            // Validate file magic numbers (file signatures)
            const fileSignature = buffer.toString('hex', 0, 4);
            const validSignatures = [
                'ffd8ff', // JPEG
                '89504e47', // PNG
                '47494638', // GIF
                '52494646', // WebP (RIFF)
            ];

            if (!validSignatures.some(sig => fileSignature.startsWith(sig))) {
                return badRequest('File content does not match allowed image formats');
            }

            // Sanitize filename to prevent path traversal
            const sanitizeFilename = (name: string) => {
                return name.replace(/[^a-zA-Z0-9.-]/g, '_');
            };

            const baseName = path.basename(imageFile.name, ext);
            const safeName = sanitizeFilename(baseName);
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
            const filename = `${uniqueSuffix}-${safeName}${ext}`;

            // Create upload directory if it doesn't exist
            const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'chatbot');

            // Ensure directory exists
            const { mkdir } = await import('fs/promises');
            await mkdir(uploadDir, { recursive: true });

            const filepath = path.join(uploadDir, filename);

            // Save file
            await writeFile(filepath, buffer);

            // Store relative URL
            imageUrl = `/uploads/chatbot/${filename}`;
        }

        // Validate that either text or image is provided
        if (messageType === 'text' && !contentText?.trim()) {
            return badRequest('Text message cannot be empty');
        }

        if (messageType === 'image' && !imageUrl) {
            return badRequest('Image file is required for image messages');
        }

        // Create message in database
        const message = await prisma.chatbotMessage.create({
            data: {
                userId: payload.userId,
                role: "USER",
                messageType,
                contentText: contentText || null,
                imageUrl: messageType === 'image' ? imageUrl : null,
                expiresAt,
            },
        });

        return NextResponse.json({
            success: true,
            message: {
                id: message.id,
                messageType: message.messageType,
                contentText: message.contentText,
                imageUrl: message.imageUrl,
                createdAt: message.createdAt.toISOString(),
                expiresAt: message.expiresAt?.toISOString() ?? null,
            },
        });
    } catch (error) {
        console.error('Error creating chatbot message:', error);
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function DELETE(req: NextRequest) {
    const payload = await getValidatedJwtPayload(req);
    if (!payload) return unauthorized();

    try {
        const { id } = await req.json();

        if (!id) {
            return badRequest('Message ID is required');
        }

        // Find the message and verify ownership
        const message = await prisma.chatbotMessage.findUnique({
            where: { id: Number(id) },
        });

        if (!message) {
            return NextResponse.json({ message: 'Message not found' }, { status: 404 });
        }

        if (message.userId !== payload.userId) {
            return unauthorized('You can only delete your own messages');
        }

        // Delete image file if exists
        if (message.messageType === 'image' && message.imageUrl) {
            try {
                const imagePath = path.join(process.cwd(), 'public', message.imageUrl);
                await unlink(imagePath);
            } catch (fileError) {
                console.warn('Failed to delete image file:', fileError);
                // Continue with DB deletion even if file deletion fails
            }
        }

        // Delete message from database
        await prisma.chatbotMessage.delete({
            where: { id: Number(id) },
        });

        return NextResponse.json({ success: true, message: 'Message deleted successfully' });

    } catch (error) {
        console.error('Error deleting chatbot message:', error);
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}
