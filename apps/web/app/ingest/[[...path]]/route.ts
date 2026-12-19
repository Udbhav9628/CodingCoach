import { NextRequest, NextResponse } from 'next/server';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ path?: string[] }> },
) {
  const { path } = await params;
  return handleProxy(request, path);
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path?: string[] }> },
) {
  const { path } = await params;
  return handleProxy(request, path);
}

async function handleProxy(request: NextRequest, pathSegments: string[] = []) {
  const searchParams = request.nextUrl.searchParams;
  const path = pathSegments.join('/');

  let host = 'https://us.i.posthog.com';
  if (pathSegments[0] === 'static' || pathSegments[0] === 'array') {
    host = 'https://us-assets.i.posthog.com';
  }

  const targetUrl = new URL(path, host);
  // A path like `\\evil.com` or `http://evil.com` resolves to another origin, which would make this an open
  // proxy serving any site's HTML from ours. Only PostHog is forwarded to.
  if (targetUrl.origin !== host) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  searchParams.forEach((value, key) => {
    targetUrl.searchParams.set(key, value);
  });

  try {
    const response = await fetch(targetUrl.toString(), {
      method: request.method,
      headers: {
        // Forward the real Content-Type so gzip-js / base64 payloads are passed correctly
        ...(request.headers.get('Content-Type')
          ? { 'Content-Type': request.headers.get('Content-Type')! }
          : {}),
        'User-Agent': request.headers.get('User-Agent') || 'Next.js Proxy',
        'X-Forwarded-For': request.headers.get('x-forwarded-for') || '',
      },
      body: request.method === 'POST' ? await request.arrayBuffer() : undefined,
      cache: 'no-store',
    });

    // 204 / 205 No Content — body not allowed in the Response constructor
    if (response.status === 204 || response.status === 205) {
      return new NextResponse(null, { status: response.status });
    }

    const data = await response.arrayBuffer();

    return new NextResponse(data, {
      status: response.status,
      headers: {
        'Content-Type': response.headers.get('Content-Type') || 'application/json',
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[PostHog Proxy Error] ${targetUrl}:`, message);
    return NextResponse.json({ error: 'Proxy failed', message }, { status: 502 });
  }
}
