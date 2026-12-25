import { type NextRequest, NextResponse } from "next/server";

// These pages are the same for everyone and served from the edge cache, so they can't carry a per-request nonce.
// They never show anything a person or the AI wrote.
const STATIC = new Set(["/", "/sign-in", "/sign-up", "/forgot-password", "/reset-password", "/offline-scan", "/suspended", "/privacy"]);

export function proxy(request: NextRequest) {
  const isStatic = STATIC.has(request.nextUrl.pathname);
  const nonce = btoa(crypto.randomUUID());
  const dev = process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "";
  const csp = [
    "default-src 'self'",
    isStatic ? `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${dev}` : `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "media-src 'self' blob: data:",
    "worker-src 'self' blob:",
    "connect-src 'self'",
    "object-src 'none'", "base-uri 'none'", "form-action 'self'", "frame-ancestors 'none'",
  ].join("; ");

  const headers = new Headers(request.headers);
  if (!isStatic) {
    headers.set("x-nonce", nonce);
    headers.set("Content-Security-Policy", csp);
  }
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = { matcher: ["/((?!api|_next/static|_next/image|ocr|.*\\..*).*)"] };
