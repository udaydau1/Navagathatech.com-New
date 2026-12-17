"use client";

import { useEffect, useRef } from "react";

declare global {
    interface Window {
        turnstile?: {
            render: (el: HTMLElement, opts: Record<string, unknown>) => string;
            reset: (id?: string) => void;
            remove: (id?: string) => void;
        };
    }
}

const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type Props = {
    /** Must match the action the server expects for this form ("contact" | "apply"). */
    action: "contact" | "apply";
    onToken: (token: string | null) => void;
    /** Change this value to force a fresh challenge (tokens are single-use). */
    resetKey?: number;
};

export function TurnstileWidget({ action, onToken, resetKey = 0 }: Props) {
    const ref = useRef<HTMLDivElement>(null);
    const widgetId = useRef<string | undefined>(undefined);
    const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

    useEffect(() => {
        if (!siteKey || !ref.current) return;
        let cancelled = false;

        const mount = () => {
            if (cancelled || !ref.current || !window.turnstile) return;
            widgetId.current = window.turnstile.render(ref.current, {
                sitekey: siteKey,
                action,
                callback: (t: string) => onToken(t),
                "expired-callback": () => onToken(null),
                "error-callback": () => onToken(null),
            });
        };

        if (window.turnstile) {
            mount();
        } else {
            let script = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
            if (!script) {
                script = document.createElement("script");
                script.src = SCRIPT_SRC;
                script.async = true;
                script.defer = true;
                document.head.appendChild(script);
            }
            script.addEventListener("load", mount);
        }

        return () => {
            cancelled = true;
            if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current);
            widgetId.current = undefined;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [siteKey, action, resetKey]);

    if (!siteKey) {
        return <p className="text-xs text-red-600">Security check is not configured. Please try again later.</p>;
    }
    return <div ref={ref} className="min-h-[65px]" />;
}
