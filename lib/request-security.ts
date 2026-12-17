import { NextResponse } from "next/server";

function normalizeHost(raw: string | null): string | null {
    if (!raw) return null;
    const candidate = raw.split(",")[0]?.trim().toLowerCase();
    if (!candidate || /[\s/\\@?#]/.test(candidate)) return null;
    return candidate;
}

export function sameOriginRequest(req: Request): boolean {
    const fetchSite = req.headers.get("sec-fetch-site");
    if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
        return false;
    }

    const origin = req.headers.get("origin");
    if (!origin) return false;

    try {
        const originUrl = new URL(origin);
        if (originUrl.protocol !== "http:" && originUrl.protocol !== "https:") {
            return false;
        }
        const originHost = originUrl.host.toLowerCase();
        const forwardedHost = normalizeHost(req.headers.get("x-forwarded-host"));
        const headerHost = normalizeHost(req.headers.get("host"));
        const urlHost = new URL(req.url).host.toLowerCase();
        const expectedHost = forwardedHost || headerHost || urlHost;

        return originHost === expectedHost;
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
