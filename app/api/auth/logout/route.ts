import { NextResponse } from "next/server";
import { logout } from "@/lib/auth";
import { csrfResponse, sameOriginRequest } from "@/lib/request-security";

export async function POST(req: Request) {
    if (!sameOriginRequest(req)) return csrfResponse();
    await logout();
    return NextResponse.json({ success: true });
}
