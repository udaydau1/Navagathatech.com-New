import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

export async function proxy(req: NextRequest) {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) {
        return new NextResponse("Service unavailable.", { status: 503 });
    }

    const token = req.cookies.get("session")?.value;
    if (!token) {
        return NextResponse.redirect(new URL("/login", req.url));
    }

    try {
        const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), {
            algorithms: ["HS256"],
        });
        if (payload.email !== "hr@navagathatech.com") {
            return NextResponse.redirect(new URL("/login", req.url));
        }
        return NextResponse.next();
    } catch {
        return NextResponse.redirect(new URL("/login", req.url));
    }
}

export const config = {
    matcher: ["/admin/:path*"],
};
