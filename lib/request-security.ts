import { NextResponse } from "next/server";

export function sameOriginRequest(req: Request): boolean {
    const origin = req.headers.get("origin");
    if (!origin) return false;
    try {
        return new URL(origin).host === new URL(req.url).host;
    } catch {
        return false;
    }
}

export function csrfResponse(): NextResponse {
    return NextResponse.json(
        { success: false, message: "Request rejected." },
        { status: 403 }
    );
}
