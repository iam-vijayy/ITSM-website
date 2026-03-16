import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export type JwtAuthPayload = {
    userId: number;
    email: string;
    name: string;
    role: "ADMIN" | "USER";
    subscriptionActive?: boolean;
};

/**
 * Extracts the bearer token from the request.
 * Priority: HttpOnly cookie first, then Authorization header (for API clients).
 */
async function getToken(req: Request): Promise<string | null> {
    // 1. Prefer the secure HttpOnly cookie
    const cookieStore = await cookies();
    const cookieToken = cookieStore.get("auth_token")?.value;
    if (cookieToken) return cookieToken;

    // 2. Fallback: Bearer token header (useful for server-to-server or mobile clients)
    const header = req.headers.get("authorization") ?? req.headers.get("Authorization");
    if (header?.startsWith("Bearer ")) {
        const token = header.slice(7).trim();
        if (token) return token;
    }

    return null;
}

export async function getJwtPayload(req: Request): Promise<JwtAuthPayload | null> {
    const token = await getToken(req);
    if (!token) return null;
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        console.error('[auth] JWT_SECRET environment variable is not set');
        return null;
    }
    try {
        return jwt.verify(token, secret) as JwtAuthPayload;
    } catch {
        return null;
    }
}

export async function getValidatedJwtPayload(req: Request): Promise<JwtAuthPayload | null> {
    const payload = await getJwtPayload(req);
    if (!payload) return null;

    try {
        const user = await prisma.user.findUnique({
            where: { id: payload.userId },
            select: { id: true, deletedAt: true, disabled: true },
        });

        if (!user || user.deletedAt || user.disabled) return null;
        return payload;
    } catch (error) {
        console.error('[auth] DB error during token validation:', error);
        return null;
    }
}

