import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
    try {
        const { email, password } = await req.json();

        if (!email || !password) {
            return NextResponse.json(
                { message: "Email and password required" },
                { status: 400 }
            );
        }

        if (typeof email !== 'string' || !EMAIL_REGEX.test(email) || email.length > 255) {
            return NextResponse.json(
                { message: "Invalid credentials" },
                { status: 401 }
            );
        }

        if (typeof password !== 'string' || password.length > 128) {
            return NextResponse.json(
                { message: "Invalid credentials" },
                { status: 401 }
            );
        }

        const user = await prisma.user.findUnique({
            where: { email: email.toLowerCase() },
            include: { subscription: true },
        });

        if (!user) {
            return NextResponse.json(
                { message: "Invalid credentials" },
                { status: 401 }
            );
        }

        if (user.deletedAt) {
            return NextResponse.json(
                { message: "Invalid credentials" },
                { status: 401 }
            );
        }

        if (user.disabled) {
            return NextResponse.json(
                { message: "Account disabled" },
                { status: 403 }
            );
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return NextResponse.json(
                { message: "Invalid credentials" },
                { status: 401 }
            );
        }

        const subscriptionActive = user.subscriptionActive ?? false;
        const subscriptionExpiresAt = user.subscription?.endAt
            ? new Date(user.subscription.endAt).toISOString()
            : null;
        const isSubscriptionValid = subscriptionActive && subscriptionExpiresAt
            ? new Date(subscriptionExpiresAt) > new Date()
            : false;

        const token = jwt.sign(
            {
                userId: user.id,
                email: user.email,
                name: user.fullName,
                role: user.role,
                subscriptionActive: isSubscriptionValid,
                subscriptionExpiresAt: subscriptionExpiresAt || null,
            },
            process.env.JWT_SECRET!,
            { expiresIn: "1d" }
        );

        // Set the token as a secure, HttpOnly cookie — never accessible to JavaScript
        const cookieStore = await cookies();
        cookieStore.set("auth_token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 60 * 24, // 1 day in seconds
            path: "/",
        });

        // Return only what the frontend router needs — no raw token in the body
        return NextResponse.json({
            role: user.role,
            subscriptionActive: isSubscriptionValid,
            subscriptionExpiresAt,
        });

    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json(
            { message: "Login failed" },
            { status: 500 }
        );
    }
}
