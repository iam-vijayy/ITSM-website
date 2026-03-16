import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getValidatedJwtPayload } from "@/lib/server/auth";

function forbidden(message = "Forbidden") {
    return NextResponse.json({ message }, { status: 403 });
}

function unauthorized(message = "Unauthorized") {
    return NextResponse.json({ message }, { status: 401 });
}

function badRequest(message = "Bad request") {
    return NextResponse.json({ message }, { status: 400 });
}

function notFound(message = "Not found") {
    return NextResponse.json({ message }, { status: 404 });
}

type UserRow = {
    id: number;
    fullName: string;
    email: string;
    role: "ADMIN" | "USER";
    disabled: boolean;
    subscriptionActive: boolean;
    createdAt: Date;
    subscription?: {
        status?: string | null;
        startAt?: Date | null;
        endAt?: Date | null;
    } | null;
};

function mapUserRowToDto(u: UserRow) {
    const subscription = u.subscription ?? null;

    const subStatus =
        subscription?.status === "active" || subscription?.status === "expired"
            ? subscription.status
            : u.subscriptionActive
                ? "active"
                : "expired";

    const startDate = subscription?.startAt
        ? new Date(subscription.startAt).toISOString()
        : new Date(u.createdAt).toISOString();

    const endDate = subscription?.endAt
        ? new Date(subscription.endAt).toISOString()
        : new Date(u.createdAt).toISOString();

    return {
        id: u.id.toString(),
        name: u.fullName,
        email: u.email,
        role: u.role === "ADMIN" ? "admin" : "user",
        status: u.disabled ? "inactive" : "active",
        subscription: {
            status: subStatus,
            startDate,
            endDate,
        },
        createdAt: new Date(u.createdAt).toISOString(),
    };
}

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
    const payload = await getValidatedJwtPayload(req);
    if (!payload) return unauthorized();
    if (payload.role !== "ADMIN") return forbidden();

    const { id } = await ctx.params;
    const userId = Number(id);
    if (!Number.isFinite(userId)) return badRequest("Invalid user id");

    const user = await prisma.user.findFirst({
        where: { id: userId, deletedAt: null },
        include: { subscription: true },
    });
    if (!user) return notFound();

    return NextResponse.json({ user: mapUserRowToDto(user) });
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
    const payload = await getValidatedJwtPayload(req);
    if (!payload) return unauthorized();
    if (payload.role !== "ADMIN") return forbidden();

    const { id } = await ctx.params;
    const userId = Number(id);
    if (!Number.isFinite(userId)) return badRequest("Invalid user id");

    const body = await req.json().catch(() => null);
    if (!body) return badRequest("Invalid JSON body");

    const { disabled }: { disabled?: boolean } = body;
    if (typeof disabled !== "boolean") return badRequest("disabled must be a boolean");

    const target = await prisma.user.findFirst({
        where: { id: userId, deletedAt: null },
        select: { id: true, role: true },
    });
    if (!target) return notFound();
    if (target.role === "ADMIN") return forbidden("Cannot disable an admin");

    const updated = await prisma.user.update({
        where: { id: userId },
        data: { disabled },
        include: { subscription: true },
    });

    return NextResponse.json({ user: mapUserRowToDto(updated) });
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
    const payload = await getValidatedJwtPayload(req);
    if (!payload) return unauthorized();
    if (payload.role !== "ADMIN") return forbidden();

    const { id } = await ctx.params;
    const userId = Number(id);
    if (!Number.isFinite(userId)) return badRequest("Invalid user id");

    const target = await prisma.user.findFirst({
        where: { id: userId, deletedAt: null },
        select: { id: true, role: true },
    });
    if (!target) return notFound();
    if (target.role === "ADMIN") return forbidden("Cannot remove an admin");

    await prisma.$transaction([
        prisma.subscription.deleteMany({
            where: { userId },
        }),
        prisma.user.delete({
            where: { id: userId },
        }),
    ]);

    return NextResponse.json({ ok: true, id: userId.toString() });
}
