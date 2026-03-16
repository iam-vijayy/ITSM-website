import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";

// Routes that require a valid auth_token cookie to access
const PROTECTED_PREFIXES = ["/admin", "/dashboard"];

// Routes only accessible to unauthenticated users
const GUEST_ONLY_ROUTES = ["/login", "/register"];

// Routes that authenticated users with expired subscriptions must be able to reach
const SUBSCRIPTION_GATE_ROUTES = ["/subscription"];

export function middleware(req: NextRequest) {
    const { pathname } = req.nextUrl;
    const token = req.cookies.get("auth_token")?.value;

    const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
    const isGuestOnly = GUEST_ONLY_ROUTES.some((r) => pathname === r);

    // ── 1. Block unauthenticated access to protected pages ──────────────────────
    if (isProtected && !token) {
        const url = req.nextUrl.clone();
        url.pathname = "/login";
        return NextResponse.redirect(url);
    }

    // ── 2. Guest-only pages: if token present, check if user needs subscription ─
    // We decode the JWT to find out the user's subscription status.
    // Expired users must NOT be sent to /dashboard — they need /subscription.
    if (isGuestOnly && token) {
        try {
            const payload = jwt.verify(token, process.env.JWT_SECRET!) as {
                role?: string;
                subscriptionActive?: boolean;
            };

            const url = req.nextUrl.clone();

            if (payload.role === "ADMIN") {
                url.pathname = "/admin";
                return NextResponse.redirect(url);
            }

            // For regular users: only redirect away from login if subscription is active
            if (payload.subscriptionActive === true) {
                url.pathname = "/dashboard";
                return NextResponse.redirect(url);
            }

            // Expired/unsubscribed users: send to subscription page instead of dashboard
            url.pathname = "/subscription";
            return NextResponse.redirect(url);
        } catch {
            // Token is invalid/expired — let them through to login/register
            return NextResponse.next();
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/((?!_next/static|_next/image|favicon.ico|api/).*)",
    ],
};
