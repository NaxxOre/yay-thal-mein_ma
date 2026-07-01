// middleware.ts — Zero-dependency, Vercel Edge compatible
// This middleware BLOCKS requests in real-time (not just monitors).
// It calls Bloom's /api/sdk/evaluate to check if the IP/country/session should be blocked.
export default async function middleware(req: Request) {
  const url = new URL(req.url);
  const ingestUrl = process.env.BLOOM_INGEST_URL || 'https://preview-chat-1f0f3b4a-0a57-4464-9092-a459304b45bc.space-z.ai';
  const projectId = process.env.BLOOM_PROJECT_ID || '';
  const apiKey = process.env.BLOOM_API_KEY || '';

  const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '';
  const userAgent = req.headers.get('user-agent') || '';
  const sessionId = req.headers.get('authorization')?.replace('Bearer ', '') || '';

  // STEP 1: Synchronous threat evaluation — should we block this request?
  try {
    const evalRes = await fetch(ingestUrl + '/api/sdk/evaluate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Bloom-Project': projectId,
        'X-Bloom-Key': apiKey,
      },
      body: JSON.stringify({
        ip: clientIp,
        path: url.pathname,
        userAgent: userAgent,
        sessionId: sessionId,
      }),
      signal: AbortSignal.timeout(800),
    });
    const decision = await evalRes.json();
    if (decision.action === 'BLOCK') {
      // ACTUALLY BLOCK the request — return 403
      return new Response(JSON.stringify({
        error: 'Access Denied by Bloom',
        rule: decision.rule,
        reason: decision.reason,
      }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  } catch {}

  // STEP 2: Log the request (fire-and-forget)
  const payload = {
    method: req.method,
    path: url.pathname,
    host: url.host,
    ip: clientIp,
    userAgent: userAgent,
    statusCode: 200,
    responseTime: 0,
  };
  try {
    fetch(ingestUrl + '/api/sdk/ingest', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Bloom-Project': projectId,
        'X-Bloom-Key': apiKey,
      },
      body: JSON.stringify(payload),
    }).catch(() => {});
  } catch {}

  // Allow the request to continue
  return new Response(null, {
    headers: { 'x-middleware-next': '1' },
  });
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|assets).*)'],
};