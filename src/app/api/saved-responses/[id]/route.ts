import { NextRequest, NextResponse } from 'next/server';
import { getValidatedJwtPayload } from '@/lib/server/auth';
import { prisma } from '@/lib/prisma';

function unauthorized(message = 'Unauthorized') {
    return NextResponse.json({ message }, { status: 401 });
}

// DELETE: Delete a saved response
export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const payload = await getValidatedJwtPayload(req);
    if (!payload) return unauthorized();

    try {
        const { id: idStr } = await params;
        const id = parseInt(idStr);
        if (isNaN(id)) {
            return NextResponse.json(
                { message: 'Invalid ID' },
                { status: 400 }
            );
        }

        // Verify the saved response belongs to the user
        const savedResponse = await prisma.savedResponse.findFirst({
            where: {
                id,
                userId: payload.userId,
            },
        });

        if (!savedResponse) {
            return NextResponse.json(
                { message: 'Saved response not found' },
                { status: 404 }
            );
        }

        await prisma.savedResponse.delete({
            where: { id },
        });

        return NextResponse.json({ message: 'Saved response deleted successfully' });
    } catch (error) {
        console.error('Error deleting saved response:', error);
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}
