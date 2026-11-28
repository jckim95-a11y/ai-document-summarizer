import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const rateLimit = new Map<string, { count: number; resetTime: number }>();
const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS = 10;

export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith('/api/summarize')) {
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
      'unknown';
    const now = Date.now();
    const entry = rateLimit.get(ip);

    if (entry && now < entry.resetTime) {
      if (entry.count >= MAX_REQUESTS) {
        return NextResponse.json(
          {
            error: {
              code: 'RATE_LIMITED',
              message:
                '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.',
            },
          },
          { status: 429 }
        );
      }
      entry.count++;
    } else {
      rateLimit.set(ip, { count: 1, resetTime: now + WINDOW_MS });
    }
  }

  return NextResponse.next();
}

export const config = { matcher: '/api/:path*' };
