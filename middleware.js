import { NextResponse } from 'next/server';

// In-memory rate limiter (best-effort within a single serverless instance).
// For production at scale, replace with a distributed store such as Upstash Redis.
const rateLimitStore = new Map();
const WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS = 10;      // per IP per window

function getClientIp(req) {
    return (
        req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
        req.headers.get('x-real-ip') ??
        'unknown'
    );
}

function isRateLimited(key) {
    const now = Date.now();
    const windowStart = now - WINDOW_MS;
    const timestamps = rateLimitStore.get(key) ?? [];
    const recent = timestamps.filter(t => t > windowStart);

    if (recent.length >= MAX_REQUESTS) {
        rateLimitStore.set(key, recent);
        return true;
    }

    recent.push(now);
    rateLimitStore.set(key, recent);

    // Periodically prune stale entries to avoid unbounded memory growth
    if (rateLimitStore.size > 5000) {
        for (const [k, times] of rateLimitStore.entries()) {
            if (times.every(t => t < windowStart)) {
                rateLimitStore.delete(k);
            }
        }
    }

    return false;
}

export function middleware(req) {
    const { pathname, method } = req.nextUrl;
    const rateLimitedRoutes = ['/api/event', '/api/notifications'];

    if (rateLimitedRoutes.includes(pathname) && req.method === 'POST') {
        const ip = getClientIp(req);
        const key = `${ip}:${pathname}`;
        if (isRateLimited(key)) {
            return NextResponse.json(
                { success: false, message: 'Too many requests. Please try again later.' },
                { status: 429 }
            );
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/api/event', '/api/notifications'],
};
