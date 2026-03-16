import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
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

export async function GET(req: Request) {
    const payload = await getValidatedJwtPayload(req);
    if (!payload) return unauthorized();
    if (payload.role !== "ADMIN") return forbidden();

    const users = await prisma.user.findMany({
        where: { deletedAt: null },
        include: { subscription: true },
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
        users: users.map(mapUserRowToDto),
    });
}

export async function POST(req: Request) {
    const payload = await getValidatedJwtPayload(req);
    if (!payload) return unauthorized();
    if (payload.role !== "ADMIN") return forbidden();

    const body = await req.json().catch(() => null);
    if (!body) return badRequest("Invalid JSON body");

    const {
        name,
        email,
        password,
        role,
        subscription,
    }: {
        name?: string;
        email?: string;
        password?: string;
        role?: "user" | "admin";
        subscription?: {
            plan?: string;
            status?: "active" | "expired";
            startDate?: string;
            endDate?: string;
        };
    } = body;

    if (!name || !email || !password || !role) {
        return badRequest("name, email, password, and role are required");
    }

    const normalizedRole = role === "admin" ? "ADMIN" : "USER";

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing && existing.deletedAt === null) {
        return NextResponse.json({ message: "User already exists" }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const now = new Date();
    const subStatus = subscription?.status ?? (normalizedRole === "ADMIN" ? "active" : "expired");
    const startAt = subscription?.startDate ? new Date(subscription.startDate) : now;
    const endAt = subscription?.endDate ? new Date(subscription.endDate) : now;
    const plan = subscription?.plan ?? "Manual";

    const created = await prisma.user.create({
        data: {
            fullName: name,
            email,
            password: hashedPassword,
            role: normalizedRole,
            subscriptionActive: subStatus === "active",
            disabled: false,
            subscription: normalizedRole === "USER"
                ? {
                    create: {
                        plan,
                        status: subStatus,
                        startAt,
                        endAt,
                    },
                }
                : undefined,
        },
        include: { subscription: true },
    });

    return NextResponse.json({ user: mapUserRowToDto(created) }, { status: 201 });
}

