import { NextRequest, NextResponse } from 'next/server';
import { getValidatedJwtPayload } from '@/lib/server/auth';
import { prisma } from '@/lib/prisma';

export interface SavedResponseItem {
    id: string;
    title: string;
    category: string;
    updatedAt: Date;
}

/**
 * Derive a category tag from the response content / related prompt.
 * Falls back to "General" if no keyword matches.
 */
function deriveCategory(text: string): string {
    const lower = text.toLowerCase();
    if (/vpn|network|dns|firewall|router|switch|lan|wan|tcp|udp/.test(lower)) return 'NETWORK';
    if (/azure|aws|gcp|cloud|s3|ec2|lambda|terraform|kubernetes|k8s/.test(lower)) return 'CLOUD';
    if (/security|auth|password|ssh|ssl|tls|certificate|exploit|vuln|cve/.test(lower)) return 'SECURITY';
    if (/database|db|sql|postgres|mysql|redis|mongo|query/.test(lower)) return 'DATABASE';
    if (/server|linux|windows|cpu|ram|disk|memory|uptime|service/.test(lower)) return 'INFRA';
    return 'GENERAL';
}

export async function GET(req: NextRequest) {
    try {
        const payload = await getValidatedJwtPayload(req);
        if (!payload || payload.role !== 'ADMIN') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Fetch admin user IDs first, then their saved responses
        const adminUsers = await prisma.user.findMany({
            where: { role: 'ADMIN', deletedAt: null },
            select: { id: true },
        });
        const adminIds = adminUsers.map((u) => u.id);

        const responses = await prisma.savedResponse.findMany({
            where: { userId: { in: adminIds } },
            orderBy: { createdAt: 'desc' },
            take: 10,
            select: {
                id: true,
                preview: true,
                relatedPrompt: true,
                content: true,
                createdAt: true,
            },
        });

        const items: SavedResponseItem[] = responses.map((r) => {
            const sourceText = r.relatedPrompt ?? r.preview ?? r.content ?? '';
            const category = deriveCategory(sourceText);

            // Use the related prompt (truncated) as the title, fall back to preview
            const rawTitle = r.relatedPrompt ?? r.preview ?? 'Saved Response';
            const title =
                rawTitle.length > 60 ? rawTitle.slice(0, 57) + '…' : rawTitle;

            return {
                id: String(r.id),
                title,
                category,
                updatedAt: r.createdAt,
            };
        });

        return NextResponse.json(items);
    } catch (error) {
        console.error('[/api/admin/saved-responses] Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
