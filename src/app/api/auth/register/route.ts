import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
    try {
        const { name, email, password } = await req.json();

        if (!name || !email || !password) {
            return NextResponse.json(
                { message: "All fields are required" },
                { status: 400 }
            );
        }

        if (typeof name !== 'string' || name.trim().length < 2 || name.length > 100) {
            return NextResponse.json(
                { message: "Name must be between 2 and 100 characters" },
                { status: 400 }
            );
        }

        if (typeof email !== 'string' || !EMAIL_REGEX.test(email) || email.length > 255) {
            return NextResponse.json(
                { message: "Invalid email address" },
                { status: 400 }
            );
        }

        if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
            return NextResponse.json(
                { message: "Password must be between 8 and 128 characters" },
                { status: 400 }
            );
        }

        const existingUser = await prisma.user.findUnique({
            where: { email: email.toLowerCase() },
        });

        if (existingUser) {
            return NextResponse.json(
                { message: "User already exists" },
                { status: 409 }
            );
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = await prisma.user.create({
            data: {
                fullName: name.trim(),
                email: email.toLowerCase(),
                password: hashedPassword,
                role: "USER",
                subscriptionActive: false,
            },
        });

        // ── Issue auth cookie immediately so the user is logged in upon registration ──
        // This prevents the redirect glitch where /subscription thinks the user is
        // unauthenticated and bounces them back to /login or /register.
        const token = jwt.sign(
            {
                userId: newUser.id,
                email: newUser.email,
                name: newUser.fullName,
                role: newUser.role,
                subscriptionActive: false,
                subscriptionExpiresAt: null,
            },
            process.env.JWT_SECRET!,
            { expiresIn: "1d" }
        );

        const cookieStore = await cookies();
        cookieStore.set("auth_token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 60 * 24, // 1 day
            path: "/",
        });

        return NextResponse.json(
            { message: "User registered successfully", role: "USER", subscriptionActive: false },
            { status: 201 }
        );
    } catch (error) {
        console.error('Registration error:', error);
        return NextResponse.json(
            { message: "Registration failed" },
            { status: 500 }
        );
    }
}
