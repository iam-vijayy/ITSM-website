import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";
import { getValidatedJwtPayload } from "@/lib/server/auth";

function unauthorized(message = "Unauthorized") {
    return NextResponse.json({ message }, { status: 401 });
}

function forbidden(message = "Forbidden") {
    return NextResponse.json({ message }, { status: 403 });
}

export async function POST(req: Request) {
    const payload = await getValidatedJwtPayload(req);
    if (!payload) return unauthorized();
    if (payload.role !== "USER") return forbidden("Only users can activate subscriptions");

    const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        include: { subscription: true },
    });

    if (!user || user.deletedAt || user.disabled) {
        return unauthorized();
    }

    const now = new Date();
    const trialDuration = 30 * 24 * 60 * 60 * 1000; // 30 days in milliseconds
    const expiresAt = new Date(now.getTime() + trialDuration);

    if (user.subscription) {
        await prisma.subscription.update({
            where: { id: user.subscription.id },
            data: {
                plan: "trial",
                status: "active",
                startAt: now,
                endAt: expiresAt,
            },
        });
    } else {
        await prisma.subscription.create({
            data: {
                userId: user.id,
                plan: "trial",
                status: "active",
                startAt: now,
                endAt: expiresAt,
            },
        });
    }

    await prisma.user.update({
        where: { id: user.id },
        data: {
            subscriptionActive: true,
        },
    });

    const newToken = jwt.sign(
        {
            userId: user.id,
            email: user.email,
            name: user.fullName,
            role: user.role,
            subscriptionActive: true,
            subscriptionExpiresAt: expiresAt.toISOString(),
        },
        process.env.JWT_SECRET!,
        { expiresIn: "1d" }
    );

    return NextResponse.json({
        message: "Subscription activated",
        token: newToken,
        subscriptionExpiresAt: expiresAt.toISOString(),
    });
}
