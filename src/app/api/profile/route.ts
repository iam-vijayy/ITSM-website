import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getValidatedJwtPayload } from "@/lib/server/auth";

function unauthorized(message = "Unauthorized") {
    return NextResponse.json({ message }, { status: 401 });
}

function badRequest(message = "Bad request") {
    return NextResponse.json({ message }, { status: 400 });
}

type ProfileDto = {
    id: string;
    name: string;
    email: string;
    role: "ADMIN" | "USER";
    subscriptionActive: boolean;
    createdAt: string;
};

function mapUserToProfileDto(user: {
    id: number;
    fullName: string;
    email: string;
    role: "ADMIN" | "USER";
    subscriptionActive: boolean;
    createdAt: Date;
}): ProfileDto {
    return {
        id: user.id.toString(),
        name: user.fullName,
        email: user.email,
        role: user.role,
        subscriptionActive: user.subscriptionActive,
        createdAt: user.createdAt.toISOString(),
    };
}

export async function GET(req: Request) {
    const payload = await getValidatedJwtPayload(req);
    if (!payload) return unauthorized();

    const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
            subscriptionActive: true,
            createdAt: true,
        },
    });

    if (!user) return unauthorized();

    return NextResponse.json({ profile: mapUserToProfileDto(user) });
}

export async function PATCH(req: Request) {
    const payload = await getValidatedJwtPayload(req);
    if (!payload) return unauthorized();

    const body = await req.json().catch(() => null);
    if (!body) return badRequest("Invalid JSON body");

    const { name }: { name?: unknown } = body;
    if (typeof name !== "string") return badRequest("name must be a string");

    const trimmed = name.trim();
    if (!trimmed) return badRequest("name cannot be empty");

    const updated = await prisma.user.update({
        where: { id: payload.userId },
        data: { fullName: trimmed },
        select: {
            id: true,
            fullName: true,
            email: true,
            role: true,
            subscriptionActive: true,
            createdAt: true,
        },
    });

    return NextResponse.json({ profile: mapUserToProfileDto(updated) });
}
